const { contextBridge: cb, ipcRenderer: ipc } = require('electron');

cb.exposeInMainWorld('menu', {
    act: (id) => ipc.send('ctxact', id),
    close: () => ipc.send('ctxclose'),
    ready: () => ipc.send('ctxready'),
    size: (w, h, ox, oy) => ipc.send('ctxsize', w, h, ox, oy),
    onitems: (fn) => ipc.on('ctxitems', (e, v) => fn(v))
});