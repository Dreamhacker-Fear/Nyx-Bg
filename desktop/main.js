const { app, BrowserWindow, screen, ipcMain, Tray, Menu, nativeImage, dialog, powerMonitor } = require('electron');
const { execFile } = require('child_process');
const { pathToFileURL } = require('url');
const fs = require('fs');
const path = require('path');

app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');

const preload = path.join(__dirname, 'preload.js');
const icon = path.join(__dirname, 'build', 'icon.png');
const DEFAULTS = {
  a: '#9fd8ff', b: '#ffffff', bg: '#000000', bg2: '#000000',
  imageFile: '', style: 'signal', dim: 30, wallpaper: true, batteryPause: true, paused: false
};
let settings = { ...DEFAULTS };
let win, ui, tray, quitting = false;

function attachToDesktop(hwnd) {
  const ps = String.raw`
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class DesktopApi {
  [DllImport("user32.dll")] public static extern IntPtr FindWindow(string c, string n);
  [DllImport("user32.dll")] public static extern IntPtr FindWindowEx(IntPtr p, IntPtr a, string c, string n);
  [DllImport("user32.dll")] public static extern IntPtr SendMessageTimeout(IntPtr h, uint m, IntPtr w, IntPtr l, uint f, uint t, out IntPtr r);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb, IntPtr l);
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern IntPtr SetParent(IntPtr c, IntPtr p);
  [DllImport("user32.dll", EntryPoint="SetWindowLongPtrW")] public static extern IntPtr SetWindowLongPtr(IntPtr h, int i, IntPtr v);
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int w, int z, uint f);
}
"@
$prog = [DesktopApi]::FindWindow('Progman', $null)
[IntPtr]$r = [IntPtr]::Zero
[void][DesktopApi]::SendMessageTimeout($prog, 0x052C, [IntPtr]::Zero, [IntPtr]::Zero, 0, 1000, [ref]$r)
$script:worker = [IntPtr]::Zero
[DesktopApi]::EnumWindows({ param($h,$l)
  $view = [DesktopApi]::FindWindowEx($h,[IntPtr]::Zero,'SHELLDLL_DefView',$null)
  if ($view -ne [IntPtr]::Zero) {
    $script:worker = [DesktopApi]::FindWindowEx([IntPtr]::Zero,$h,'WorkerW',$null)
    return $false
  }
  return $true
},[IntPtr]::Zero) | Out-Null
if ($script:worker -eq [IntPtr]::Zero) { $script:worker = $prog }
$child = [IntPtr]::new([Int64]::Parse('__HWND__', [Globalization.NumberStyles]::HexNumber))
[void][DesktopApi]::SetParent($child,$script:worker)
[void][DesktopApi]::SetWindowLongPtr($child,-16,[IntPtr]0x50000000)
[void][DesktopApi]::SetWindowPos($child,[IntPtr]::Zero,0,0,0,0,0x0001 -bor 0x0002 -bor 0x0010)
`.replace('__HWND__', hwnd);
  execFile('powershell.exe', ['-NoProfile','-ExecutionPolicy','Bypass','-WindowStyle','Hidden','-Command',ps], {windowsHide:true}, (err) => {
    if (err) console.error('Could not attach wallpaper window:', err.message);
  });
}

const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');

function loadSettings() {
  try { settings = { ...DEFAULTS, ...JSON.parse(fs.readFileSync(settingsFile(), 'utf8')) }; } catch {}
  if (settings.imageFile && !fs.existsSync(settings.imageFile)) settings.imageFile = '';
  settings.paused = false;
}

// portable builds run from a temp folder, so start-up has to point at the real exe
const loginTarget = () => ({ path: process.env.PORTABLE_EXECUTABLE_FILE || process.execPath, args: ['--hidden'] });

// what the pages need to draw
function look() {
  const onBattery = settings.batteryPause && powerMonitor.isOnBatteryPower();
  return {
    a: settings.a, b: settings.b, bg: settings.bg, bg2: settings.bg2, dim: settings.dim,
    image: settings.imageFile ? pathToFileURL(settings.imageFile).href : '',
    paused: settings.paused || onBattery
  };
}

function state() {
  return { ...settings, look: look(), startup: app.getLoginItemSettings(loginTarget()).openAtLogin };
}

function publish() {
  win?.webContents.send('settings', look());
  ui?.webContents.send('state', state());
}

let saveTimer;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => fs.writeFile(settingsFile(), JSON.stringify(settings), () => {}), 300);
}

function change(next) {
  const hex = /^#[0-9a-f]{6}$/i;
  for (const key of ['a', 'b', 'bg', 'bg2']) if (hex.test(next[key])) settings[key] = next[key];
  for (const key of ['wallpaper', 'batteryPause', 'paused']) if (typeof next[key] === 'boolean') settings[key] = next[key];
  if (Number.isFinite(next.dim)) settings.dim = Math.max(0, Math.min(90, next.dim));
  if (next.imageFile === '') settings.imageFile = '';
  if (['signal', 'depth', 'doors'].includes(next.style) && next.style !== settings.style) {
    settings.style = next.style;
    if (win) loadWallpaperPage();
  }
  if (typeof next.startup === 'boolean') app.setLoginItemSettings({ openAtLogin: next.startup, ...loginTarget() });
  if (settings.wallpaper && !win) showWallpaper();
  if (!settings.wallpaper && win) win.destroy();
  save();
  publish();
  buildTray();
}

async function chooseImage() {
  const result = await dialog.showOpenDialog(ui, {
    title: 'Choose a background', properties: ['openFile'],
    filters: [{ name: 'Pictures', extensions: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp'] }]
  });
  if (result.canceled) return;
  // keep a copy, so moving the original does not break the wallpaper
  const source = result.filePaths[0];
  const copy = path.join(app.getPath('userData'), 'background-' + Date.now() + path.extname(source).toLowerCase());
  fs.copyFileSync(source, copy);
  if (settings.imageFile) fs.rm(settings.imageFile, { force: true }, () => {});
  settings.imageFile = copy;
  save();
  publish();
}

function loadWallpaperPage() {
  win.loadFile(path.join(__dirname, { depth: 'depth.html', doors: 'doors.html' }[settings.style] || 'index.html'), { hash: 'wallpaper' });
}

function showWallpaper() {
  const { x, y, width, height } = screen.getPrimaryDisplay().bounds;
  win = new BrowserWindow({
    x, y, width, height, frame: false, show: false, resizable: false,
    movable: false, minimizable: false, maximizable: false, fullscreen: false,
    skipTaskbar: true, focusable: false, backgroundColor: '#000000',
    webPreferences: { preload, contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.setMenuBarVisibility(false);
  loadWallpaperPage();
  win.once('ready-to-show', () => {
    win.showInactive();
    attachToDesktop(win.getNativeWindowHandle().readBigUInt64LE(0).toString(16));
  });
  win.on('closed', () => { win = null; });
}

function showApp() {
  if (ui) { ui.show(); ui.focus(); return; }
  ui = new BrowserWindow({
    width: 1100, height: 720, minWidth: 900, minHeight: 600, useContentSize: true,
    title: 'NYX Signal', icon, backgroundColor: '#1b1b1d', autoHideMenuBar: true,
    webPreferences: { preload, contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  ui.setMenuBarVisibility(false);
  ui.loadFile(path.join(__dirname, 'app.html'));
  // closing keeps the wallpaper running; reopen from the tray
  ui.on('close', (e) => { if (!quitting) { e.preventDefault(); ui.hide(); } });
}

function buildTray() {
  if (!tray) {
    tray = new Tray(nativeImage.createFromPath(icon).resize({ width: 16, height: 16 }));
    tray.setToolTip('NYX Signal');
    tray.on('click', showApp);
  }
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open NYX Signal', click: showApp },
    { label: 'Pause', type: 'checkbox', checked: settings.paused, click: (item) => change({ paused: item.checked }) },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() }
  ]));
}

ipcMain.handle('state:get', () => state());
ipcMain.on('state:change', (e, next) => change(next || {}));
ipcMain.handle('image:choose', chooseImage);

const single = app.requestSingleInstanceLock();
if (!single) app.quit();
app.on('second-instance', showApp);
app.on('before-quit', () => { quitting = true; });

app.whenReady().then(() => {
  if (!single) return;
  loadSettings();
  powerMonitor.on('on-battery', publish);
  powerMonitor.on('on-ac', publish);
  if (settings.wallpaper) showWallpaper();
  buildTray();
  if (!process.argv.includes('--hidden')) showApp();
});

app.on('window-all-closed', () => {}); // the tray keeps it alive
