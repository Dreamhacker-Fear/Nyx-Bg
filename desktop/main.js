const { app, BrowserWindow, screen } = require('electron');
const { execFile } = require('child_process');
const path = require('path');

let win;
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

app.whenReady().then(() => {
  const display = screen.getPrimaryDisplay();
  const { x, y, width, height } = display.bounds;
  win = new BrowserWindow({
    x, y, width, height, frame:false, show:false, resizable:false,
    movable:false, minimizable:false, maximizable:false, fullscreen:false,
    skipTaskbar:true, focusable:false, backgroundColor:'#000000',
    webPreferences:{ contextIsolation:true, nodeIntegration:false, sandbox:true }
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
});

app.on('window-all-closed', () => app.quit());
