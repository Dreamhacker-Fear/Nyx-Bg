const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('nyxDesktop', {
  onColours(apply) {
    ipcRenderer.on('colours', (e, c) => apply(c));
    ipcRenderer.invoke('colours:get').then(apply);
  },
  getColours: () => ipcRenderer.invoke('colours:get'),
  setColours: (c) => ipcRenderer.send('colours:set', c)
});
