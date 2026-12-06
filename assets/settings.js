const q = (id) => document.getElementById(id);

const ids = ['tgask', 'tgrestore', 'tghistory', 'tgpopups', 'tgdnt', 'tghttps'];
const keys = {
    tgask: 'ask',
    tgrestore: 'restore',
    tghistory: 'history',
    tgpopups: 'popups',
    tgdnt: 'dnt',
    tghttps: 'https'
};

let state = {};
const busy = {};
const vids = {};

const mkvid = () => {
    const v = document.createElement('video');
    v.width = 72;
    v.height = 36;
    v.muted = true;
    v.preload = 'auto';
    v.setAttribute('playsinline', '');
    return v;
};

const rest = (id, on) => {
    const b = q(id);
    if (!b) return;
    const im = b.querySelector('.tstatic');
    if (im) im.src = on ? 'on_static.svg' : 'off_static.svg';
};

const apply = () => {
    ids.forEach((id) => rest(id, !!state[keys[id]]));
    const dl = q('search');
    if (dl && state.downloads) dl.value = state.downloads;
};

const flip = (id) => {
    if (busy[id]) return;
    const b = q(id);
    if (!b) return;
    const im = b.querySelector('.tstatic');
    if (!im) return;
    const k = keys[id];
    const target = !state[k];
    busy[id] = true;
    const vd = vids[id] || (vids[id] = mkvid());
    vd.src = target ? 'on_anim.webm' : 'off_anim.webm';
    im.remove();
    b.appendChild(vd);
    vd.currentTime = 0;
    const done = () => {
        if (!busy[id]) return;
        vd.remove();
        im.src = target ? 'on_static.svg' : 'off_static.svg';
        b.appendChild(im);
        state[k] = target;
        busy[id] = false;
        sapi.put(state);
    };
    vd.onended = done;
    vd.onerror = done;
    vd.play().catch(done);
};

ids.forEach((id) => {
    const b = q(id);
    if (b) b.onclick = () => flip(id);
});

const dl = q('search');
if (dl) dl.onchange = () => {
    state.downloads = dl.value;
    sapi.put(state);
};

const br = q('browse');
if (br) br.onclick = () => {
    sapi.pick().then((p) => {
        if (!p) return;
        if (dl) dl.value = p;
        state.downloads = p;
        sapi.put(state);
    });
};

const sec = (name) => {
    const m = q('secmain');
    const s = q('secsecure');
    const vm = q('main');
    const vs = q('secure');
    if (m) m.classList.toggle('hidden', name !== 'main');
    if (s) s.classList.toggle('hidden', name !== 'secure');
    if (vm) vm.classList.toggle('active', name === 'main');
    if (vs) vs.classList.toggle('active', name === 'secure');
};

const vm = q('main');
const vs = q('secure');
if (vm) vm.onclick = () => sec('main');
if (vs) vs.onclick = () => sec('secure');

sapi.get().then((s) => {
    state = s || {};
    apply();
}).catch(() => {
    state = {};
    apply();
});

sec('main');