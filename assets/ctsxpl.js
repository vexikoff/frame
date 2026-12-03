const { contextBridge: cb, ipcRenderer: ipc } = require('electron');

cb.exposeInMainWorld('set', {
    close: () => ipc.send('setclose')
});