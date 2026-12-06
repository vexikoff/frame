const { contextBridge: cb, ipcRenderer: ipc } = require('electron');

cb.exposeInMainWorld('menu', {
    act: (id) => ipc.send('ctxact', id),
    close: () => ipc.send('ctxclose'),
    gone: () => ipc.send('ctxgone'),
    ready: () => ipc.send('ctxready'),
    size: (w, h) => ipc.send('ctxsize', w, h),
    ondata: (fn) => ipc.on('ctxdata', (e, v) => fn(v)),
    onexit: (fn) => ipc.on('ctxexit', () => fn())
});