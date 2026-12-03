const $ = (id) => document.getElementById(id);
const mx = $('maximize');
const rs = $('maximized');
const br = document.querySelector('.browse');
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

frame.ismax().then(set);
frame.onmax(set);

const logo = document.createElement('img');
logo.src = 'x.png';
logo.alt = '';
logo.className = 'framex';

const wv = document.createElement('webview');
wv.setAttribute('partition', 'persist:frame');
wv.setAttribute('useragent', ua);
wv.setAttribute('src', start);
br.appendChild(wv);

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

const nav = () => {
    bp.setAttribute('stroke', wv.canGoBack() ? '#9D9D9D' : '#616161');
    np.setAttribute('stroke', wv.canGoForward() ? '#9D9D9D' : '#616161');
};

const fx = (on) => {
    br.classList.toggle('nonfx', !on);
    if (on) pn.appendChild(logo);
    else logo.remove();
};

const chk = () => wv
    .executeJavaScript("!!document.querySelector('meta[name=framex]')")
    .then(fx)
    .catch(() => {});

wv.addEventListener('did-finish-load', () => { chk(); nav(); });
wv.addEventListener('did-navigate', (e) => { show(e.url); nav(); });
wv.addEventListener('did-navigate-in-page', (e) => {
    if (e.isMainFrame) { show(e.url); nav(); }
});

$('back').onclick = () => wv.canGoBack() && wv.goBack();
$('next').onclick = () => wv.canGoForward() && wv.goForward();
$('reload').onclick = () => wv.reload();
$('home').onclick = () => wv.loadURL(start);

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
    wv.loadURL(u);
};

ut.onclick = open;
ui.onkeydown = (e) => {
    if (e.key === 'Enter') go();
    if (e.key === 'Escape') shut();
};
ui.onblur = shut;

show(start);