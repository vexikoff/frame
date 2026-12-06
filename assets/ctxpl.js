const { contextBridge: cb, ipcRenderer: ipc } = require('electron');

cb.exposeInMainWorld('menu', {
    act: (id) => ipc.send('ctxact', id),
    close: () => ipc.send('ctxclose'),
    ready: () => ipc.send('ctxready'),
    size: (w, h) => ipc.send('ctxsize', w, h),
    ondata: (fn) => ipc.on('ctxdata', (e, v) => fn(v))
});