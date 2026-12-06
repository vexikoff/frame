const { contextBridge: cb, ipcRenderer: ipc } = require('electron');

cb.exposeInMainWorld('set', {
    newtab: () => ipc.send('setnewtab'),
    newwin: () => ipc.send('setnewwin'),
    downl: () => ipc.send('setdownl'),
    page: (n) => ipc.send('setpage', n),
    ready: () => ipc.send('setready'),
    size: (w, h) => ipc.send('setsize', w, h),
    close: () => ipc.send('setclose')
});