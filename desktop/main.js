const { app, BrowserWindow, screen, ipcMain, Tray, Menu, nativeImage } = require('electron');
const { execFile } = require('child_process');
const path = require('path');

let win, controls, tray, quitting = false;
let colours = { a: '#9fd8ff', b: '#ffffff', bg: '#000000', bg2: '#000000' }; // kept while the app runs
const preload = path.join(__dirname, 'preload.js');
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');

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

// The wallpaper sits behind the desktop icons, so the wheels get their own window.
function showControls() {
  if (controls) { controls.show(); controls.focus(); return; }
  const area = screen.getPrimaryDisplay().workArea;
  const width = 860, height = 300;
  controls = new BrowserWindow({
    width, height, x: area.x + area.width - width - 16, y: area.y + area.height - height - 16,
    useContentSize: true, resizable: false, maximizable: false, fullscreenable: false,
    title: 'NYX SIGNAL', backgroundColor: '#05080c',
    webPreferences: { preload, contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  controls.setMenuBarVisibility(false);
  controls.loadFile(path.join(__dirname, 'controls.html'));
  // closing only hides it; reopen from the tray
  controls.on('close', (e) => { if (!quitting) { e.preventDefault(); controls.hide(); } });
}

function createTray() {
  const size = 16, pixels = Buffer.alloc(size * size * 4); // BGRA dot
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if (Math.hypot(x - 7.5, y - 7.5) < 7) pixels.set([255, 216, 159, 255], (y * size + x) * 4);
  }
  tray = new Tray(nativeImage.createFromBitmap(pixels, { width: size, height: size }));
  tray.setToolTip('NYX SIGNAL');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Colours', click: showControls },
    { label: 'Quit', click: () => app.quit() }
  ]));
  tray.on('click', showControls);
}

ipcMain.handle('colours:get', () => colours);
ipcMain.on('colours:set', (e, next) => {
  const hex = /^#[0-9a-f]{6}$/i;
  if (!hex.test(next?.a) || !hex.test(next?.b) || !hex.test(next?.bg) || !hex.test(next?.bg2)) return;
  colours = { a: next.a, b: next.b, bg: next.bg, bg2: next.bg2 };
  win?.webContents.send('colours', colours);
});

const single = app.requestSingleInstanceLock();
if (!single) app.quit();
app.on('second-instance', showControls);
app.on('before-quit', () => { quitting = true; });

app.whenReady().then(() => {
  if (!single) return;
  const display = screen.getPrimaryDisplay();
  const { x, y, width, height } = display.bounds;
  win = new BrowserWindow({
    x, y, width, height, frame:false, show:false, resizable:false,
    movable:false, minimizable:false, maximizable:false, fullscreen:false,
    skipTaskbar:true, focusable:false, backgroundColor:'#000000',
    webPreferences:{ preload, contextIsolation:true, nodeIntegration:false, sandbox:true }
  });
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname,'index.html'));
  win.once('ready-to-show', () => {
    win.showInactive();
    const raw = win.getNativeWindowHandle();
    const hwnd = raw.readBigUInt64LE(0).toString(16);
    attachToDesktop(hwnd);
  });
  win.on('closed', () => { win = null; });
  createTray();
  showControls();
});

app.on('window-all-closed', () => app.quit());
