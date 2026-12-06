const { contextBridge: cb, ipcRenderer: ipc } = require('electron');

cb.exposeInMainWorld('pop', {
    close: () => ipc.send('popclose'),
    size: (w, h) => ipc.send('popsize', w, h),
    dlget: () => ipc.invoke('dlget'),
    dlcnc: (id) => ipc.invoke('dlcnc', id),
    dlshw: (id) => ipc.invoke('dlshw', id),
    dldel: (id) => ipc.invoke('dldel', id)
});