const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('nyxDesktop', {
  // wallpaper page
  onSettings(apply) {
    ipcRenderer.on('settings', (e, look) => apply(look));
    ipcRenderer.invoke('state:get').then((s) => apply(s.look));
  },
  // app window
  getState: () => ipcRenderer.invoke('state:get'),
  onState: (apply) => ipcRenderer.on('state', (e, s) => apply(s)),
  change: (next) => ipcRenderer.send('state:change', next),
  chooseImage: () => ipcRenderer.invoke('image:choose')
});
