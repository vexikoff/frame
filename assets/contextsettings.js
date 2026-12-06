const q = (id) => document.getElementById(id);
const oc = q('ctxc');

const nf = q('newfx');
const nw = q('newwin');
const dx = q('downlx');
const hx = q('historyx');
const st = q('settinx');
const ab = q('about');
const ax = q('aboutx');

if (nf) nf.onclick = () => set.newtab();
if (nw) nw.onclick = () => set.newwin();
if (dx) dx.onclick = () => set.downl();
if (hx) hx.onclick = () => set.page('history');
if (st) st.onclick = () => set.page('settings');
if (ab) ab.onclick = () => set.page('about');
if (ax) ax.onclick = () => set.page('aboutx');

const ms = () => {
    if (!oc) return;
    const r = oc.getBoundingClientRect();
    set.size(Math.ceil(r.width), Math.ceil(r.height));
};

ms();

if (document.fonts && document.fonts.ready) document.fonts.ready.then(ms).catch(ms);

window.addEventListener('load', ms);

set.ready();