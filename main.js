const { app, BrowserWindow: bw, Menu: menu, ipcMain: ipc, shell, protocol, net, session, webContents: wcx, screen, clipboard, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL: pf } = require('url');

const root = app.getAppPath();

const strictu = false;

const det = `(() => {
    const sheets = [];
    for (let i = 0; i < document.styleSheets.length; i++) sheets.push(document.styleSheets[i]);
    try { const ad = document.adoptedStyleSheets; if (ad) for (let i = 0; i < ad.length; i++) sheets.push(ad[i]); } catch {}
    const isSB = (sel) => !!sel && sel.indexOf('::-webkit-scrollbar') !== -1;
    const scan = (rules) => {
        if (!rules) return false;
        for (let i = 0; i < rules.length; i++) {
            const r = rules[i];
            if (isSB(r.selectorText)) return true;
            if (r.style && (r.style.getPropertyValue('scrollbar-width') || r.style.getPropertyValue('scrollbar-color'))) return true;
            if (r.cssRules && scan(r.cssRules)) return true;
        }
        return false;
    };
    let unknown = false;
    for (let i = 0; i < sheets.length; i++) {
        try { if (scan(sheets[i].cssRules)) return { site: true, unknown: false }; } catch { unknown = true; }
    }
    return { site: false, unknown: unknown };
})()`;

const mez = `(() => {
    const m = document.querySelector('.ctx');
    const de = document.documentElement;
    const db = document.body;
    const cs = getComputedStyle(db);
    const ml = parseFloat(cs.marginLeft) || 0;
    const mr = parseFloat(cs.marginRight) || 0;
    const mt = parseFloat(cs.marginTop) || 0;
    const mb = parseFloat(cs.marginBottom) || 0;
    if (m) {
        const r = m.getBoundingClientRect();
        return [Math.ceil(r.width) + ml + mr, Math.ceil(r.height) + mt + mb, ml, mt];
    }
    return [Math.max(de.scrollWidth, db.scrollWidth), Math.max(de.scrollHeight, db.scrollHeight), ml, mt];
})()`;

protocol.registerSchemesAsPrivileged([{ scheme: 'frame', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

const sb = () => {
    try {
        return fs.readFileSync(path.join(root, 'assets', 'scroll.css'), 'utf8');
    } catch {
        return '';
    }
};

app.setAppUserModelId('xyz.vexikoff.frame');

if (!app.requestSingleInstanceLock()) app.quit();

let win = null;
let ctxw = null;
let ctxwcid = 0;
let ctxpar = null;
let ctxitems = [];
let ctxx = 0;
let ctxy = 0;
let setw = null;
let setan = null;

const send = () => {
    if (win && !win.isDestroyed()) win.webContents.send('maxstate', win.isMaximized());
};

const closectx = () => {
    const w = ctxw;
    ctxw = null;
    ctxpar = null;
    ctxwcid = 0;
    ctxitems = [];
    if (w && !w.isDestroyed()) w.destroy();
};

const closeset = () => {
    const w = setw;
    setw = null;
    setan = null;
    if (w && !w.isDestroyed()) w.destroy();
};

const canb = (wc) => wc.navigationHistory ? wc.navigationHistory.canGoBack() : false;
const canf = (wc) => wc.navigationHistory ? wc.navigationHistory.canGoForward() : false;

const builditems = (wc, params) => {
    const items = [];

    if (canb(wc)) items.push({ id: 'back', label: 'Назад' });
    if (canf(wc)) items.push({ id: 'forward', label: 'Вперёд' });
    items.push({ id: 'reload', label: 'Обновить' });

    if (params.isEditable) {
        if (params.selectionText) items.push({ id: 'cut', label: 'Вырезать' });
        if (params.selectionText) items.push({ id: 'copy', label: 'Копировать' });
        items.push({ id: 'paste', label: 'Вставить' });
        items.push({ id: 'selectall', label: 'Выделить всё' });
    } else {
        if (params.selectionText) items.push({ id: 'copy', label: 'Копировать' });
        items.push({ id: 'selectall', label: 'Выделить всё' });
    }

    if (params.linkURL) {
        items.push({ id: 'copylink', label: 'Копировать ссылку' });
        items.push({ id: 'openlink', label: 'Открыть ссылку' });
    }

    if (params.mediaType === 'image') {
        items.push({ id: 'copyimage', label: 'Копировать изображение' });
        items.push({ id: 'saveimage', label: 'Сохранить изображение как' });
    }

    items.push({ id: 'inspect', label: 'Исследовать элемент' });

    return items;
};

const openctx = async (gwc, params) => {
    if (!win || win.isDestroyed()) return;
    closeset();
    closectx();
    ctxwcid = gwc.id;
    ctxpar = params;
    ctxitems = builditems(gwc, params);

    const rect = await win.webContents.executeJavaScript('(()=>{const e=document.querySelector("webview");if(!e)return null;const r=e.getBoundingClientRect();return{l:r.left+e.clientLeft,t:r.top+e.clientTop}})()');
    if (!rect) return;
    if (!win || win.isDestroyed()) return;

    const bd = win.getContentBounds();
    ctxx = bd.x + rect.l + params.x;
    ctxy = bd.y + rect.t + params.y;

    const disp = screen.getDisplayMatching(win.getBounds());
    const wa = disp.workArea;

    ctxw = new bw({
        width: wa.width,
        height: wa.height,
        x: wa.x,
        y: wa.y,
        show: false,
        frame: false,
        transparent: true,
        resizable: false,
        movable: false,
        skipTaskbar: true,
        focusable: true,
        parent: win,
        webPreferences: {
            preload: path.join(root, 'assets', 'ctxpl.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            spellcheck: false
        }
    });

    ctxw.loadFile(path.join(root, 'assets', 'context.html'));
    ctxw.on('blur', () => closectx());
};

const doact = async (id) => {
    const wc = wcx.fromId(ctxwcid);
    if (!wc || wc.isDestroyed()) { closectx(); return; }
    if (id === 'back') { if (wc.navigationHistory) wc.navigationHistory.goBack(); }
    else if (id === 'forward') { if (wc.navigationHistory) wc.navigationHistory.goForward(); }
    else if (id === 'reload') wc.reload();
    else if (id === 'cut') wc.cut();
    else if (id === 'copy') wc.copy();
    else if (id === 'paste') wc.paste();
    else if (id === 'selectall') wc.selectAll();
    else if (id === 'copylink' && ctxpar && ctxpar.linkURL) clipboard.writeText(ctxpar.linkURL);
    else if (id === 'openlink' && ctxpar && ctxpar.linkURL) wc.loadURL(ctxpar.linkURL);
    else if (id === 'copyimage' && ctxpar && ctxpar.srcURL) {
        try {
            const r = await net.fetch(ctxpar.srcURL);
            const ab = await r.arrayBuffer();
            const img = nativeImage.createFromBuffer(Buffer.from(ab));
            if (!img.isEmpty()) clipboard.writeImage(img);
        } catch {}
    }
    else if (id === 'saveimage' && ctxpar && ctxpar.srcURL) wc.downloadURL(ctxpar.srcURL);
    else if (id === 'inspect' && ctxpar) wc.inspectElement(ctxpar.x, ctxpar.y);
    closectx();
};

const openset = async () => {
    if (!win || win.isDestroyed()) return;
    closectx();
    closeset();

    const r = await win.webContents.executeJavaScript('(()=>{const e=document.getElementById("settings");if(!e)return null;const b=e.getBoundingClientRect();return{l:b.left,t:b.top,b:b.bottom}})()');
    if (!r) return;
    if (!win || win.isDestroyed()) return;

    const bd = win.getContentBounds();
    setan = { x: bd.x + r.l, t: bd.y + r.t, b: bd.y + r.b };

    const disp = screen.getDisplayMatching(win.getBounds());
    const wa = disp.workArea;

    setw = new bw({
        width: wa.width,
        height: wa.height,
        x: wa.x,
        y: wa.y,
        show: false,
        frame: false,
        transparent: true,
        resizable: false,
        movable: false,
        skipTaskbar: true,
        focusable: true,
        parent: win,
        webPreferences: {
            preload: path.join(root, 'assets', 'ctsxpl.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            spellcheck: false
        }
    });

    setw.webContents.on('context-menu', (e) => e.preventDefault());
    setw.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    setw.webContents.on('did-fail-load', closeset);
    setw.on('blur', closeset);
    setw.webContents.on('before-input-event', (e, i) => {
        if (i.type === 'keyDown' && i.key === 'Escape') closeset();
    });

    setw.loadFile(path.join(root, 'assets', 'contextsettings.html'));

    setw.webContents.once('did-finish-load', () => {
        if (!setw || setw.isDestroyed()) return;
        setw.webContents.executeJavaScript(mez).then((sz) => {
            if (!setw || setw.isDestroyed()) return;
            if (!win || win.isDestroyed() || !setan) { closeset(); return; }

            const ww = Math.max(1, Math.round(Array.isArray(sz) ? sz[0] : 1));
            const wh = Math.max(1, Math.round(Array.isArray(sz) ? sz[1] : 1));
            const ox = Array.isArray(sz) ? Math.round(sz[2] || 0) : 0;
            const oy = Array.isArray(sz) ? Math.round(sz[3] || 0) : 0;

            const wa2 = screen.getDisplayMatching(win.getBounds()).workArea;
            let x = setan.x - ox;
            let y = setan.b + 4 - oy;

            if (y + wh > wa2.y + wa2.height) y = setan.t - wh - 4 - oy;
            if (x + ww > wa2.x + wa2.width) x = wa2.x + wa2.width - ww;
            if (y < wa2.y) y = wa2.y;
            if (x < wa2.x) x = wa2.x;

            setw.setBounds({ x: Math.round(x), y: Math.round(y), width: ww, height: wh });
            setw.show();
            setw.focus();
        }).catch(() => closeset());
    });
};

const make = () => {
    win = new bw({
        width: 1100,
        height: 700,
        minWidth: 384,
        minHeight: 48,
        title: 'Frame',
        icon: path.join(root, 'icon.ico'),
        backgroundColor: '#1e1e1e',
        show: false,
        titleBarStyle: 'hidden',
        resizable: true,
        minimizable: true,
        maximizable: true,
        webPreferences: {
            preload: path.join(root, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            spellcheck: false,
            webviewTag: true
        }
    });

    win.loadFile(path.join(root, 'index.html'));
    win.once('ready-to-show', () => win.show());

    win.webContents.on('context-menu', (e) => e.preventDefault());

    win.webContents.on('will-attach-webview', (e, wp) => {
        delete wp.preload;
        wp.nodeIntegration = false;
        wp.contextIsolation = true;
        wp.sandbox = true;
    });

    win.webContents.setWindowOpenHandler(({ url }) => {
        if (/^https?:\/\//i.test(url)) shell.openExternal(url);
        return { action: 'deny' };
    });

    win.on('maximize', send);
    win.on('unmaximize', send);
    win.on('minimize', () => { closectx(); closeset(); });
    win.on('closed', () => { closectx(); closeset(); win = null; });
};

app.on('web-contents-created', (e, c) => {
    if (c.getType() !== 'webview') return;
    c.on('dom-ready', () => {
        const css = sb();
        if (!css) return;
        c.executeJavaScript(det).then((res) => {
            if (!res || res.site) return;
            if (strictu && res.unknown) return;
            if (c.isDestroyed()) return;
            c.insertCSS(css, { cssOrigin: 'user' });
        }).catch(() => {});
    });
    c.on('context-menu', (ev, params) => { openctx(c, params); });
    c.on('did-start-navigation', closectx);
    c.setWindowOpenHandler(({ url }) => {
        if (/^(https?|frame):\/\//i.test(url)) c.loadURL(url);
        return { action: 'deny' };
    });
});

ipc.on('min', () => win?.minimize());
ipc.on('max', () => {
    if (!win) return;
    win.isMaximized() ? win.unmaximize() : win.maximize();
});
ipc.on('close', () => win?.close());
ipc.handle('ismax', () => win?.isMaximized() ?? false);
ipc.on('ctxact', (e, id) => doact(id));
ipc.on('ctxclose', closectx);
ipc.on('ctxready', (e) => {
    if (!ctxw || ctxw.isDestroyed() || e.sender !== ctxw.webContents) return;
    ctxw.webContents.send('ctxitems', ctxitems);
});
ipc.on('ctxsize', (e, w, h, ox, oy) => {
    if (!ctxw || ctxw.isDestroyed() || e.sender !== ctxw.webContents) return;
    if (!win || win.isDestroyed()) { closectx(); return; }
    const ww = Math.max(1, Math.round(w));
    const wh = Math.max(1, Math.round(h));
    const disp = screen.getDisplayMatching(win.getBounds());
    const wa = disp.workArea;
    let x = ctxx - Math.round(ox || 0);
    let y = ctxy - Math.round(oy || 0);
    if (x + ww > wa.x + wa.width) x = wa.x + wa.width - ww;
    if (y + wh > wa.y + wa.height) y = wa.y + wa.height - wh;
    if (x < wa.x) x = wa.x;
    if (y < wa.y) y = wa.y;
    ctxw.setBounds({ x: Math.round(x), y: Math.round(y), width: ww, height: wh });
    ctxw.show();
    ctxw.focus();
});
ipc.on('setopen', openset);
ipc.on('setclose', closeset);

app.on('second-instance', () => {
    if (!win) return;
    closectx();
    closeset();
    if (win.isMinimized()) win.restore();
    win.focus();
});

app.whenReady().then(() => {
    menu.setApplicationMenu(null);
    const ses = session.fromPartition('persist:frame');
    ses.protocol.handle('frame', (req) => {
        const u = new URL(req.url);
        if (u.host !== 'home') return new Response('', { status: 404 });
        const base = path.join(root, 'assets');
        let rel = u.pathname.replace(/^\/+/, '');
        try { rel = decodeURIComponent(rel); } catch { return new Response('', { status: 400 }); }
        if (!rel) rel = 'home.html';
        const file = path.join(base, rel);
        if (!file.startsWith(base)) return new Response('', { status: 403 });
        return net.fetch(pf(file).toString()).catch(() => new Response('', { status: 404 }));
    });
    make();
    app.on('activate', () => {
        if (bw.getAllWindows().length === 0) make();
    });
});

app.on('window-all-closed', () => app.quit());