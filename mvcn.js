const $ = (id) => document.getElementById(id);
const mx = $('maximize');
const rs = $('maximized');
const br = document.querySelector('.browse');
const le = document.querySelector('.lefd');
const pn = document.querySelector('.urlpanel');
const dm = $('domain');
const nu = $('nexturl');
const ui = $('urlinput');
const ut = document.querySelector('.urltext');
const gd = $('guard');
const ng = $('nonguard');
const bp = document.querySelector('#back path');
const np = document.querySelector('#next path');
const start = 'frame://home';
const ua = navigator.userAgent.replace(/\s(Electron|Frame)\/\S+/g, '') + ' FrameX/1.0';

let tabs = [];
let act = null;
let sq = 0;
let cur = start;

const set = (on) => {
    mx.classList.toggle('hidden', on);
    rs.classList.toggle('hidden', !on);
};

$('minimize').onclick = () => frame.min();
mx.onclick = () => frame.max();
rs.onclick = () => frame.max();
$('close').onclick = () => frame.close();
$('settings').onclick = () => frame.setopen();
$('new').onclick = () => add(start);

const dwn = $('downlx');
if (dwn) dwn.onclick = () => frame.popopen();

frame.ismax().then(set);
frame.onmax(set);

if (frame.onnewtab) frame.onnewtab(() => add(start));

if (frame.onopenurl) frame.onopenurl((u, rep) => {
    if (rep && act) act.wv.loadURL(u);
    else add(u);
});

const logo = document.createElement('img');
logo.src = 'x.png';
logo.alt = '';
logo.className = 'framex';

const hostn = (u) => {
    try {
        const x = new URL(u);
        return x.protocol === 'frame:' ? 'frame://' + x.host : x.host;
    } catch {
        return u;
    }
};

const show = (u) => {
    try {
        const x = new URL(u);
        const p = x.pathname + x.search + x.hash;
        cur = u;
        dm.textContent = x.protocol === 'frame:' ? 'frame://' + x.host : x.host;
        nu.textContent = p === '/' ? '' : p;
        const sec = x.protocol === 'https:';
        gd.classList.toggle('hidden', !sec);
        ng.classList.toggle('hidden', sec);
    } catch {}
};

const fx = (on) => {
    br.classList.toggle('nonfx', !on);
    if (on) pn.appendChild(logo);
    else logo.remove();
};

const chk = () => {
    if (!act) return;
    act.wv
        .executeJavaScript("!!document.querySelector('meta[name=framex]')")
        .then(fx)
        .catch(() => {});
};

const nav = () => {
    if (!act) return;
    bp.setAttribute('stroke', act.wv.canGoBack() ? '#9D9D9D' : '#616161');
    np.setAttribute('stroke', act.wv.canGoForward() ? '#9D9D9D' : '#616161');
};

const uptab = (tab) => {
    tab.text.textContent = tab.title || hostn(tab.url);
    const src = tab.url === start ? 'logo.png' : (tab.fav || 'logo.png');
    if (tab.icon.getAttribute('src') !== src) tab.icon.src = src;
};

const sw = (tab) => {
    if (!tab) return;
    act = tab;
    tabs.forEach((t) => {
        const on = t === tab;
        t.wv.style.opacity = on ? '1' : '0';
        t.wv.style.zIndex = on ? '2' : '1';
        t.el.classList.toggle('active', on);
    });
    show(tab.url);
    uptab(tab);
    nav();
    chk();
};

const mk = (url) => {
    const tab = { id: ++sq, url, title: '', fav: '' };

    const wv = document.createElement('webview');
    wv.setAttribute('partition', 'persist:frame');
    wv.setAttribute('useragent', ua);
    wv.setAttribute('src', url);
    br.appendChild(wv);

    const el = document.createElement('div');
    el.className = 'vkl';

    const ic = document.createElement('img');
    ic.className = 'icon';
    ic.alt = '';
    ic.src = 'logo.png';

    const tx = document.createElement('p');
    tx.textContent = 'New Tab';

    const cl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    cl.setAttribute('class', 'closetab');
    cl.setAttribute('width', '7');
    cl.setAttribute('height', '7');
    cl.setAttribute('viewBox', '0 0 7 7');
    cl.setAttribute('fill', 'none');
    cl.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

    const cp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    cp.setAttribute('d', 'M0.353516 6.35352L3.35352 3.35352M3.35352 3.35352L6.35352 0.353516M3.35352 3.35352L0.353516 0.353516M3.35352 3.35352L6.35352 6.35352');
    cp.setAttribute('stroke', '#9D9D9D');

    cl.appendChild(cp);

    el.appendChild(ic);
    el.appendChild(tx);
    el.appendChild(cl);
    le.appendChild(el);

    tab.wv = wv;
    tab.el = el;
    tab.icon = ic;
    tab.text = tx;

    ic.onerror = () => {
        ic.src = 'logo.png';
        ic.onerror = null;
    };

    el.onclick = () => sw(tab);

    el.addEventListener('mousedown', (e) => {
        if (e.button === 1) e.preventDefault();
    });

    el.addEventListener('auxclick', (e) => {
        if (e.button === 1) {
            e.preventDefault();
            del(tab);
        }
    });

    cl.onclick = (e) => {
        e.stopPropagation();
        del(tab);
    };

    wv.addEventListener('did-navigate', (e) => {
        tab.url = e.url;
        tab.title = '';
        tab.fav = '';
        if (tab === act) show(e.url);
        uptab(tab);
        nav();
    });

    wv.addEventListener('did-navigate-in-page', (e) => {
        if (!e.isMainFrame) return;
        tab.url = e.url;
        if (tab === act) show(e.url);
        uptab(tab);
        nav();
    });

    wv.addEventListener('did-finish-load', () => {
        if (tab === act) {
            chk();
            nav();
        }
    });

    wv.addEventListener('page-title-updated', (e) => {
        tab.title = e.title;
        uptab(tab);
    });

    wv.addEventListener('page-favicon-updated', (e) => {
        tab.fav = e.favicons && e.favicons[0] ? e.favicons[0] : '';
        uptab(tab);
    });

    tabs.push(tab);
    return tab;
};

const add = (url) => {
    const tab = mk(url);
    sw(tab);
    return tab;
};

const del = (tab) => {
    const i = tabs.indexOf(tab);
    if (i === -1) return;

    const was = tab === act;
    tabs.splice(i, 1);
    tab.el.remove();
    tab.wv.remove();

    if (!was) return;

    act = null;
    if (!tabs.length) add(start);
    else sw(tabs[Math.max(0, i - 1)]);
};

$('back').onclick = () => act && act.wv.canGoBack() && act.wv.goBack();
$('next').onclick = () => act && act.wv.canGoForward() && act.wv.goForward();
$('reload').onclick = () => {
    if (!act) return;
    act.wv.stop();
    act.wv.reload();
};
$('home').onclick = () => act && act.wv.loadURL(start);

const open = () => {
    if (pn.classList.contains('inputed')) return;
    pn.classList.add('inputed');
    ui.classList.remove('hidden');
    dm.classList.add('hidden');
    nu.classList.add('hidden');
    ui.value = cur;
    ui.focus();
    ui.select();
};

const shut = () => {
    pn.classList.remove('inputed');
    ui.classList.add('hidden');
    dm.classList.remove('hidden');
    nu.classList.remove('hidden');
};

const go = () => {
    const t = ui.value.trim();
    if (!t) return shut();
    let u;
    if (/^(frame|https?):\/\//i.test(t)) u = t;
    else if (/^localhost(:\d+)?(\/\S*)?$/i.test(t)) u = 'http://' + t;
    else if (/^\S+\.\S{2,}(:\d+)?(\/\S*)?$/.test(t)) u = 'https://' + t;
    else u = 'https://www.google.com/search?q=' + encodeURIComponent(t);
    shut();
    if (act) act.wv.loadURL(u);
};

ut.onclick = open;
ui.onkeydown = (e) => {
    if (e.key === 'Enter') go();
    if (e.key === 'Escape') shut();
};
ui.onblur = shut;

add(start);