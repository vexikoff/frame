const { app, BrowserWindow: bw, Menu: menu, ipcMain: ipc, shell, protocol, net, session, webContents: wcx, screen, clipboard, nativeImage: ni, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL: pf } = require('url');

const root = app.getAppPath();
const strictu = false;

const pg = {
    home: 'home.html',
    settings: 'settings.html',
    history: 'history.html',
    downloads: 'downloads.html',
    about: 'about.html',
    aboutx: 'aboutx.html'
};

const plumb = 'html,body{margin:0!important;padding:0!important;overflow:hidden!important;background:transparent!important}.ctxc{position:fixed!important;top:0;left:0;margin:0!important;width:max-content!important}@keyframes ctxout{from{opacity:1;filter:blur(0)}to{opacity:0;filter:blur(24px)}}.ctxc.out{animation:ctxout .16s cubic-bezier(.333333,.333333,.333333,1) forwards;pointer-events:none}';

const det = `(() => {
    const sheets = [];
    for (let i = 0; i < document.styleSheets.length; i++) sheets.push(document.styleSheets[i]);
    try { const ad = document.adoptedStyleSheets; if (ad) for (let i = 0; i < ad.length; i++) sheets.push(ad[i]); } catch {}
    const issb = (sel) => !!sel && sel.indexOf('::-webkit-scrollbar') !== -1;
    const scan = (rules) => {
        if (!rules) return false;
        for (let i = 0; i < rules.length; i++) {
            const r = rules[i];
            if (issb(r.selectorText)) return true;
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

protocol.registerSchemesAsPrivileged([{ scheme: 'frame', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

const scs = () => {
    try {
        return fs.readFileSync(path.join(root, 'assets', 'scroll.css'), 'utf8');
    } catch {
        return '';
    }
};

const sf = () => path.join(app.getPath('userData'), 'settings.json');
const hf = () => path.join(app.getPath('userData'), 'history.json');

let harr = [];
let hon = false;
let aon = false;
let dlp = '';
let htm = null;
let hid = 0;
const hc = {};

const hld = () => {
    try {
        harr = JSON.parse(fs.readFileSync(hf(), 'utf8')) || [];
    } catch {
        harr = [];
    }
    try {
        const s = JSON.parse(fs.readFileSync(sf(), 'utf8'));
        hon = !!s.history;
        aon = !!s.ask;
        dlp = s.downloads ? s.downloads : '';
    } catch {
        hon = false;
        aon = false;
        dlp = '';
    }
};

const hwr = () => {
    if (htm) clearTimeout(htm);
    htm = setTimeout(() => {
        try {
            fs.writeFileSync(hf(), JSON.stringify(harr));
        } catch {}
    }, 400);
};

const had = (u) => {
    if (!hon) return;
    if (!u || u.indexOf('frame://') === 0 || u.indexOf('about:') === 0) return;
    const l = harr[harr.length - 1];
    if (l && l.url === u) return;
    hid += 1;
    harr.push({ id: String(Date.now()) + String(hid), url: u, title: '', fav: '', ts: Date.now() });
    if (harr.length > 5000) harr.splice(0, harr.length - 5000);
    hwr();
};

const hmt = (u, k, v) => {
    if (!hon || !u || !v) return;
    for (let i = harr.length - 1; i >= 0; i--) {
        if (harr[i].url === u) {
            harr[i][k] = v;
            break;
        }
    }
    hwr();
};

const darr = [];
const dmap = new Map();
let did = 0;

app.setAppUserModelId('xyz.vexikoff.frame');

if (!app.requestSingleInstanceLock()) app.quit();

const wins = new Set();

let cw = null;
let co = null;
let ci = 0;
let cp = null;
let cit = [];
let cx = 0;
let cy = 0;
let cex = false;

let sw = null;
let so = null;
let sx = 0;
let sy = 0;

let pw = null;
let po = null;

const dc = () => {
    const w = cw;
    cw = null;
    co = null;
    cp = null;
    ci = 0;
    cit = [];
    cex = false;
    if (w && !w.isDestroyed()) w.destroy();
};

const cc = (force) => {
    const w = cw;
    if (!w || w.isDestroyed()) {
        dc();
        return;
    }
    if (force) {
        dc();
        return;
    }
    if (cex) return;
    cex = true;
    w.webContents.send('ctxexit');
    setTimeout(() => {
        if (cw === w) dc();
    }, 260);
};

const ds = () => {
    const w = sw;
    sw = null;
    so = null;
    if (w && !w.isDestroyed()) w.destroy();
};

const dp = () => {
    const w = pw;
    pw = null;
    po = null;
    if (w && !w.isDestroyed()) w.destroy();
};

const cl = (x, y, w, h, wa) => {
    let px = x;
    let py = y;
    if (px + w > wa.x + wa.width) px = wa.x + wa.width - w;
    if (py + h > wa.y + wa.height) py = wa.y + wa.height - h;
    if (px < wa.x) px = wa.x;
    if (py < wa.y) py = wa.y;
    return [px, py];
};

const sm = (win) => {
    if (win && !win.isDestroyed()) win.webContents.send('maxstate', win.isMaximized());
};

const ckb = (wc) => wc.navigationHistory ? wc.navigationHistory.canGoBack() : false;
const ckf = (wc) => wc.navigationHistory ? wc.navigationHistory.canGoForward() : false;

const bi = (wc, params) => {
    const items = [];

    if (params.linkURL) {
        items.push({ id: 'openlinktab', label: 'Open link in new tab' });
        items.push({ id: 'openlinkwin', label: 'Open link in new window' });
        items.push({ id: 'openlink', label: 'Open link' });
        items.push({ id: 'copylink', label: 'Copy link' });
        items.push({ id: 'savelink', label: 'Save link as' });
    }

    if (params.mediaType === 'image') {
        items.push({ id: 'openimagetab', label: 'Open image in new tab' });
        items.push({ id: 'saveimage', label: 'Save image as' });
        items.push({ id: 'copyimage', label: 'Copy image' });
        items.push({ id: 'copyimageurl', label: 'Copy image URL' });
    }

    if (params.isEditable) {
        if (params.selectionText) items.push({ id: 'cut', label: 'Cut' });
        if (params.selectionText) items.push({ id: 'copy', label: 'Copy' });
        items.push({ id: 'paste', label: 'Paste' });
        items.push({ id: 'selectall', label: 'Select all' });
    } else if (params.selectionText) {
        items.push({ id: 'copy', label: 'Copy' });
        items.push({ id: 'selectall', label: 'Select all' });
    }

    if (!params.linkURL && !params.isEditable && !params.selectionText && params.mediaType !== 'image') {
        if (ckb(wc)) items.push({ id: 'back', label: 'Back' });
        if (ckf(wc)) items.push({ id: 'forward', label: 'Forward' });
        items.push({ id: 'reload', label: 'Reload' });
    }

    items.push({ id: 'inspect', label: 'Inspect element' });

    return items;
};

const oc = (gwc, params) => {
    const host = (gwc.getOwnerBrowserWindow && gwc.getOwnerBrowserWindow()) || bw.getFocusedWindow();
    if (!host || host.isDestroyed()) return;

    const p = screen.getCursorScreenPoint();

    ds();
    dp();
    cc(true);

    co = host;
    ci = gwc.id;
    cp = params;
    cit = bi(gwc, params);
    cx = p.x;
    cy = p.y;
    cex = false;

    cw = new bw({
        width: 480,
        height: 640,
        x: p.x,
        y: p.y,
        show: false,
        frame: false,
        transparent: true,
        backgroundColor: '#00000000',
        resizable: false,
        movable: false,
        skipTaskbar: true,
        focusable: true,
        parent: host,
        webPreferences: {
            preload: path.join(root, 'assets', 'ctxpl.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            spellcheck: false
        }
    });

    cw.loadFile(path.join(root, 'assets', 'context.html'));
    cw.webContents.once('did-finish-load', () => {
        if (!cw || cw.isDestroyed()) return;
        cw.webContents.insertCSS(plumb).catch(() => {});
    });
    cw.on('blur', () => cc());
};

const da = async (id) => {
    const wc = wcx.fromId(ci);
    const o = co;
    if (!wc || wc.isDestroyed()) { cc(true); return; }
    if (id === 'back') { if (wc.navigationHistory) wc.navigationHistory.goBack(); }
    else if (id === 'forward') { if (wc.navigationHistory) wc.navigationHistory.goForward(); }
    else if (id === 'reload') wc.reload();
    else if (id === 'cut') wc.cut();
    else if (id === 'copy') wc.copy();
    else if (id === 'paste') wc.paste();
    else if (id === 'selectall') wc.selectAll();
    else if (id === 'copylink' && cp && cp.linkURL) clipboard.writeText(cp.linkURL);
    else if (id === 'savelink' && cp && cp.linkURL) wc.downloadURL(cp.linkURL);
    else if (id === 'openlink' && cp && cp.linkURL) wc.loadURL(cp.linkURL);
    else if (id === 'openlinktab' && cp && cp.linkURL) {
        const u = cp.linkURL;
        cc();
        if (o && !o.isDestroyed()) o.webContents.send('openurl', u, false);
        return;
    }
    else if (id === 'openlinkwin' && cp && cp.linkURL) {
        const u = cp.linkURL;
        cc();
        mk(u);
        return;
    }
    else if (id === 'openimagetab' && cp && cp.srcURL) {
        const u = cp.srcURL;
        cc();
        if (o && !o.isDestroyed()) o.webContents.send('openurl', u, false);
        return;
    }
    else if (id === 'copyimageurl' && cp && cp.srcURL) clipboard.writeText(cp.srcURL);
    else if (id === 'copyimage' && cp && cp.srcURL) {
        try {
            const r = await net.fetch(cp.srcURL);
            const ab = await r.arrayBuffer();
            const img = ni.createFromBuffer(Buffer.from(ab));
            if (!img.isEmpty()) clipboard.writeImage(img);
        } catch {}
    }
    else if (id === 'saveimage' && cp && cp.srcURL) wc.downloadURL(cp.srcURL);
    else if (id === 'inspect' && cp) wc.inspectElement(cp.x, cp.y);
    cc();
};

const os = (host) => {
    if (!host || host.isDestroyed()) return;

    const p = screen.getCursorScreenPoint();

    cc(true);
    ds();

    so = host;
    sx = p.x;
    sy = p.y;

    sw = new bw({
        width: 480,
        height: 640,
        x: p.x,
        y: p.y,
        show: false,
        frame: false,
        transparent: true,
        backgroundColor: '#00000000',
        resizable: false,
        movable: false,
        skipTaskbar: true,
        focusable: true,
        parent: host,
        webPreferences: {
            preload: path.join(root, 'assets', 'ctxspl.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            spellcheck: false
        }
    });

    sw.webContents.on('context-menu', (e) => e.preventDefault());
    sw.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    sw.webContents.on('did-fail-load', () => ds());
    sw.webContents.on('before-input-event', (e, i) => {
        if (i.type === 'keyDown' && i.key === 'Escape') ds();
    });

    sw.loadFile(path.join(root, 'assets', 'contextsettings.html'));
    sw.on('blur', () => ds());
};

const op = (host) => {
    if (!host || host.isDestroyed()) return;
    if (pw && !pw.isDestroyed()) return;

    po = host;

    pw = new bw({
        width: 480,
        height: 640,
        x: 0,
        y: 0,
        show: false,
        frame: false,
        transparent: true,
        backgroundColor: '#00000000',
        resizable: false,
        movable: false,
        skipTaskbar: true,
        focusable: true,
        parent: host,
        webPreferences: {
            preload: path.join(root, 'assets', 'poppl.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            spellcheck: false
        }
    });

    pw.webContents.on('context-menu', (e) => e.preventDefault());
    pw.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    pw.webContents.on('did-fail-load', () => dp());
    pw.webContents.on('before-input-event', (e, i) => {
        if (i.type === 'keyDown' && i.key === 'Escape') dp();
    });

    pw.loadFile(path.join(root, 'assets', 'downloadspopup.html'));
    pw.on('blur', () => dp());
};

const pt = (host) => {
    if (!host || host.isDestroyed()) return;
    if (pw && !pw.isDestroyed()) {
        dp();
        return;
    }
    op(host);
};

const mk = (su) => {
    const win = new bw({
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

    wins.add(win);

    if (su) {
        win.webContents.once('did-finish-load', () => {
            if (!win.isDestroyed()) win.webContents.send('openurl', su, true);
        });
    }

    win.loadFile(path.join(root, 'index.html'));
    win.once('ready-to-show', () => win.show());

    win.webContents.on('context-menu', (e) => e.preventDefault());

    win.webContents.on('before-input-event', (e, i) => {
        if (i.type === 'keyDown' && i.control && !i.shift && !i.alt && !i.meta && i.key.toLowerCase() === 'j') {
            e.preventDefault();
            pt(win);
        }
    });

    win.webContents.on('will-attach-webview', (e, wp, params) => {
        const src = params && params.src ? params.src : '';
        if (src.indexOf('frame://settings') === 0 || src.indexOf('frame://history') === 0 || src.indexOf('frame://downloads') === 0) {
            wp.preload = path.join(root, 'assets', 'setpl.js');
        } else {
            delete wp.preload;
        }
        wp.nodeIntegration = false;
        wp.contextIsolation = true;
        wp.sandbox = true;
    });

    win.webContents.setWindowOpenHandler(({ url }) => {
        if (/^https?:\/\//i.test(url)) shell.openExternal(url);
        return { action: 'deny' };
    });

    win.on('maximize', () => sm(win));
    win.on('unmaximize', () => sm(win));
    win.on('minimize', () => { cc(true); ds(); dp(); });
    win.on('closed', () => {
        wins.delete(win);
        if (co === win) cc(true);
        if (so === win) ds();
        if (po === win) dp();
    });

    return win;
};

app.on('web-contents-created', (e, c) => {
    if (c.getType() !== 'webview') return;
    c.on('dom-ready', () => {
        const css = scs();
        if (!css) return;
        c.executeJavaScript(det).then((res) => {
            if (!res || res.site) return;
            if (strictu && res.unknown) return;
            if (c.isDestroyed()) return;
            c.insertCSS(css, { cssOrigin: 'user' });
        }).catch(() => {});
    });
    c.on('context-menu', (ev, params) => { oc(c, params); });
    c.on('did-start-navigation', () => cc());
    c.on('before-input-event', (e, i) => {
        if (i.type === 'keyDown' && i.control && !i.shift && !i.alt && !i.meta && i.key.toLowerCase() === 'j') {
            e.preventDefault();
            const w = c.getOwnerBrowserWindow && c.getOwnerBrowserWindow();
            if (w && !w.isDestroyed()) pt(w);
        }
    });
    c.on('did-navigate', (ev, u) => {
        hc[c.id] = u;
        had(u);
    });
    c.on('did-navigate-in-page', (ev) => {
        if (!ev.isMainFrame) return;
        hc[c.id] = ev.url;
        had(ev.url);
    });
    c.on('page-title-updated', (ev) => {
        hmt(hc[c.id], 'title', ev.title);
    });
    c.on('page-favicon-updated', (ev) => {
        hmt(hc[c.id], 'fav', ev.favicons && ev.favicons[0] ? ev.favicons[0] : '');
    });
    c.setWindowOpenHandler(({ url }) => {
        if (/^(https?|frame):\/\//i.test(url)) c.loadURL(url);
        return { action: 'deny' };
    });
});

ipc.on('min', (e) => {
    const w = bw.fromWebContents(e.sender);
    if (w) w.minimize();
});

ipc.on('max', (e) => {
    const w = bw.fromWebContents(e.sender);
    if (!w) return;
    w.isMaximized() ? w.unmaximize() : w.maximize();
});

ipc.on('close', (e) => {
    const w = bw.fromWebContents(e.sender);
    if (w) w.close();
});

ipc.handle('ismax', (e) => {
    const w = bw.fromWebContents(e.sender);
    return w ? w.isMaximized() : false;
});

ipc.on('setopen', (e) => {
    const w = bw.fromWebContents(e.sender);
    if (w) os(w);
});

ipc.on('popopen', (e) => {
    const w = bw.fromWebContents(e.sender);
    if (w) op(w);
});

ipc.on('poptoggle', (e) => {
    const w = bw.fromWebContents(e.sender);
    if (w) pt(w);
});

ipc.on('ctxact', (e, id) => da(id));
ipc.on('ctxclose', () => cc());

ipc.on('ctxgone', (e) => {
    if (cw && !cw.isDestroyed() && e.sender === cw.webContents) dc();
});

ipc.on('ctxready', (e) => {
    if (!cw || cw.isDestroyed() || e.sender !== cw.webContents) return;
    cw.webContents.send('ctxdata', { items: cit });
});

ipc.on('ctxsize', (e, w, h) => {
    if (!cw || cw.isDestroyed() || e.sender !== cw.webContents) return;
    const ref = co && !co.isDestroyed() ? co : bw.getFocusedWindow();
    if (!ref) { cc(true); return; }
    const wa = screen.getDisplayMatching(ref.getBounds()).workArea;
    const ww = Math.max(1, Math.round(w));
    const wh = Math.max(1, Math.round(h));
    const p = cl(cx, cy, ww, wh, wa);
    cw.setBounds({ x: p[0], y: p[1], width: ww, height: wh });
    cw.show();
    cw.focus();
});

ipc.on('setclose', () => ds());

ipc.on('setready', (e) => {
    if (!sw || sw.isDestroyed() || e.sender !== sw.webContents) return;
});

ipc.on('setsize', (e, w, h) => {
    if (!sw || sw.isDestroyed() || e.sender !== sw.webContents) return;
    const ref = so && !so.isDestroyed() ? so : bw.getFocusedWindow();
    if (!ref) { ds(); return; }
    const wa = screen.getDisplayMatching(ref.getBounds()).workArea;
    const ww = Math.max(1, Math.round(w));
    const wh = Math.max(1, Math.round(h));
    let y = sy + 4;
    if (y + wh > wa.y + wa.height) y = sy - wh;
    const p = cl(sx, y, ww, wh, wa);
    sw.setBounds({ x: p[0], y: p[1], width: ww, height: wh });
    sw.show();
    sw.focus();
});

ipc.on('setnewtab', (e) => {
    if (!sw || sw.isDestroyed() || e.sender !== sw.webContents) return;
    const o = so;
    ds();
    if (o && !o.isDestroyed()) o.webContents.send('newtab');
});

ipc.on('setnewwin', (e) => {
    if (!sw || sw.isDestroyed() || e.sender !== sw.webContents) return;
    ds();
    mk();
});

ipc.on('setdownl', (e) => {
    if (!sw || sw.isDestroyed() || e.sender !== sw.webContents) return;
    const o = so;
    ds();
    if (o && !o.isDestroyed()) o.webContents.send('openurl', 'frame://downloads', false);
});

ipc.on('setpage', (e, name) => {
    if (!sw || sw.isDestroyed() || e.sender !== sw.webContents) return;
    const o = so;
    ds();
    if (o && !o.isDestroyed() && pg[name]) o.webContents.send('openurl', 'frame://' + name, false);
});

ipc.on('popclose', (e) => {
    if (!pw || pw.isDestroyed() || e.sender !== pw.webContents) return;
    dp();
});

ipc.on('popsize', (e, w, h) => {
    if (!pw || pw.isDestroyed() || e.sender !== pw.webContents) return;
    const ref = po && !po.isDestroyed() ? po : bw.getFocusedWindow();
    if (!ref) { dp(); return; }
    const wa = screen.getDisplayMatching(ref.getBounds()).workArea;
    const bd = ref.getContentBounds();
    const ww = Math.max(1, Math.round(w));
    const wh = Math.max(1, Math.round(h));
    const x = bd.x + bd.width - ww - 8;
    const y = bd.y + 8;
    const p = cl(x, y, ww, wh, wa);
    pw.setBounds({ x: p[0], y: p[1], width: ww, height: wh });
    pw.show();
    pw.focus();
});

ipc.handle('setget', () => {
    try {
        return JSON.parse(fs.readFileSync(sf(), 'utf8'));
    } catch {
        return {};
    }
});

ipc.handle('setput', (e, s) => {
    try {
        fs.writeFileSync(sf(), JSON.stringify(s || {}));
    } catch {}
    hon = !!(s && s.history);
    aon = !!(s && s.ask);
    dlp = (s && s.downloads) ? s.downloads : '';
    return true;
});

ipc.handle('setpick', async (e) => {
    const w = bw.fromWebContents(e.sender);
    const r = await dialog.showOpenDialog(w, { properties: ['openDirectory'] });
    if (r.canceled || !r.filePaths.length) return null;
    return r.filePaths[0];
});

ipc.handle('hget', () => harr.slice().reverse());

ipc.handle('hdel', (e, id) => {
    harr = harr.filter((r) => r.id !== id);
    hwr();
    return true;
});

ipc.handle('hclr', () => {
    harr = [];
    hwr();
    return true;
});

ipc.on('hopn', (e, u) => {
    const w = bw.fromWebContents(e.sender);
    const host = w && w.getOwnerBrowserWindow ? w.getOwnerBrowserWindow() : null;
    if (host && !host.isDestroyed()) host.webContents.send('openurl', u, false);
});

ipc.handle('dlget', () => darr.slice().reverse());

ipc.handle('dlcnc', (e, id) => {
    const it = dmap.get(id);
    if (it) it.cancel();
    return true;
});

ipc.handle('dlshw', (e, id) => {
    const r = darr.find((x) => x.id === id);
    if (r && r.pa) shell.showItemInFolder(r.pa);
    return true;
});

ipc.handle('dldel', (e, id) => {
    const it = dmap.get(id);
    if (it) {
        try {
            it.cancel();
        } catch {}
        dmap.delete(id);
    }
    darr = darr.filter((x) => x.id !== id);
    return true;
});

app.on('second-instance', () => {
    const w = wins.values().next().value;
    if (!w) return;
    cc(true);
    ds();
    dp();
    if (w.isMinimized()) w.restore();
    w.focus();
});

app.whenReady().then(() => {
    menu.setApplicationMenu(null);
    hld();

    const ses = session.fromPartition('persist:frame');

    ses.on('will-download', (e, item, wc) => {
        const host = (wc && wc.getOwnerBrowserWindow && wc.getOwnerBrowserWindow()) || bw.getFocusedWindow();
        if (host && !host.isDestroyed()) op(host);

        const id = String(++did);
        const rc = {
            id: id,
            url: item.getURL(),
            name: item.getFilename(),
            pa: item.getSavePath(),
            st: item.getState(),
            rb: item.getReceivedBytes(),
            tb: item.getTotalBytes(),
            ti: Date.now()
        };
        darr.push(rc);
        dmap.set(id, item);

        if (!aon) {
            let dir = dlp;
            if (!dir) dir = app.getPath('downloads');
            try {
                fs.mkdirSync(dir, { recursive: true });
            } catch {}
            item.setSavePath(path.join(dir, item.getFilename()));
            rc.pa = item.getSavePath();
        }

        item.on('updated', () => {
            rc.st = item.getState();
            rc.rb = item.getReceivedBytes();
            rc.tb = item.getTotalBytes();
            rc.pa = item.getSavePath();
        });
        item.on('done', (ev, state) => {
            rc.st = state;
            rc.rb = item.getReceivedBytes();
            rc.tb = item.getTotalBytes();
            rc.pa = item.getSavePath();
        });
    });

    ses.protocol.handle('frame', (req) => {
        const u = new URL(req.url);
        if (!pg[u.host]) return new Response('', { status: 404 });
        const base = path.join(root, 'assets');
        let rel = u.pathname.replace(/^\/+/, '');
        try { rel = decodeURIComponent(rel); } catch { return new Response('', { status: 400 }); }
        if (!rel) rel = pg[u.host];
        const file = path.join(base, rel);
        if (!file.startsWith(base)) return new Response('', { status: 403 });
        return net.fetch(pf(file).toString()).catch(() => new Response('', { status: 404 }));
    });

    mk();

    app.on('activate', () => {
        if (wins.size === 0) mk();
    });
});

app.on('window-all-closed', () => app.quit());