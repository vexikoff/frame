const { contextBridge: cb, ipcRenderer: ipc } = require('electron');

cb.exposeInMainWorld('frame', {
    min: () => ipc.send('min'),
    max: () => ipc.send('max'),
    close: () => ipc.send('close'),
    ismax: () => ipc.invoke('ismax'),
    setopen: () => ipc.send('setopen'),
    popopen: () => ipc.send('popopen'),
    ctxact: (id) => ipc.send('ctxact', id),
    newwin: () => ipc.send('setnewwin'),
    onctxopen: (fn) => {
        const h = (e, v) => fn(v);
        ipc.on('ctxopen', h);
        return () => ipc.removeListener('ctxopen', h);
    },
    onctxclose: (fn) => {
        const h = () => fn();
        ipc.on('ctxclose', h);
        return () => ipc.removeListener('ctxclose', h);
    },
    onnewtab: (fn) => {
        const h = () => fn();
        ipc.on('newtab', h);
        return () => ipc.removeListener('newtab', h);
    },
    onopenurl: (fn) => {
        const h = (e, u, rep) => fn(u, rep);
        ipc.on('openurl', h);
        return () => ipc.removeListener('openurl', h);
    },
    onmax: (fn) => {
        const h = (e, s) => fn(s);
        ipc.on('maxstate', h);
        return () => ipc.removeListener('maxstate', h);
    }
});