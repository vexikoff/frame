const { contextBridge: cb, ipcRenderer: ipc } = require('electron');

cb.exposeInMainWorld('frame', {
    min: () => ipc.send('min'),
    max: () => ipc.send('max'),
    close: () => ipc.send('close'),
    ismax: () => ipc.invoke('ismax'),
    setopen: () => ipc.send('setopen'),
    onmax: (fn) => {
        const h = (e, s) => fn(s);
        ipc.on('maxstate', h);
        return () => ipc.removeListener('maxstate', h);
    }
});