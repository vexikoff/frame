const { contextBridge: cb, ipcRenderer: ipc } = require('electron');

cb.exposeInMainWorld('sapi', {
    get: () => ipc.invoke('setget'),
    put: (s) => ipc.invoke('setput', s),
    pick: () => ipc.invoke('setpick'),
    hget: () => ipc.invoke('hget'),
    hdel: (id) => ipc.invoke('hdel', id),
    hclr: () => ipc.invoke('hclr'),
    hopn: (u) => ipc.send('hopn', u),
    dlget: () => ipc.invoke('dlget'),
    dlcnc: (id) => ipc.invoke('dlcnc', id),
    dlshw: (id) => ipc.invoke('dlshw', id),
    dldel: (id) => ipc.invoke('dldel', id)
});