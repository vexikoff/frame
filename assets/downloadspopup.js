const dp = document.querySelector('.downloads');
const em = dp.querySelector('p');
const mp = new Map();

const fb = (n) => {
    if (!n) return '0 B';
    const u = ['B', 'KB', 'MB', 'GB'];
    let i = 0;
    let v = n;
    while (v >= 1024 && i < u.length - 1) {
        v /= 1024;
        i += 1;
    }
    return Math.round(v * 10) / 10 + ' ' + u[i];
};

const pc = (x) => {
    if (!x.tb || x.tb <= 0) return 0;
    return Math.round((x.rb / x.tb) * 100);
};

const mksvg = () => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('width', '12');
    s.setAttribute('height', '12');
    s.setAttribute('viewBox', '0 0 7 7');
    s.setAttribute('fill', 'none');
    s.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', 'M0.353516 6.35352L3.35352 3.35352M3.35352 3.35352L6.35352 0.353516M3.35352 3.35352L0.353516 0.353516M3.35352 3.35352L6.35352 6.35352');
    p.setAttribute('stroke', '#9D9D9D');
    s.appendChild(p);
    return s;
};

const mk = (x) => {
    const s = document.createElement('div');
    s.className = 'setting';
    const r = document.createElement('div');
    r.className = 'row';
    const ic = document.createElement('img');
    ic.className = 'icon';
    ic.src = 'logo.png';
    ic.alt = '';
    const nm = document.createElement('p');
    const pr = document.createElement('p');
    const xr = document.createElement('div');
    xr.className = 'xrow';
    const cn = document.createElement('button');
    cn.className = 'defbutton close';
    cn.type = 'button';
    cn.appendChild(mksvg());
    cn.onclick = () => pop.dldel(x.id).then(ld);
    const sh = document.createElement('button');
    sh.className = 'defbutton';
    sh.type = 'button';
    sh.textContent = 'Show';
    sh.onclick = () => pop.dlshw(x.id);
    xr.appendChild(cn);
    xr.appendChild(sh);
    r.appendChild(ic);
    r.appendChild(nm);
    r.appendChild(pr);
    r.appendChild(xr);
    s.appendChild(r);
    return { s: s, nm: nm, pr: pr };
};

const upd = (n, x) => {
    n.nm.textContent = x.name || x.url;
    n.pr.textContent = pc(x) + '% ' + fb(x.rb) + ' / ' + (x.tb > 0 ? fb(x.tb) : '?');
};

const ms = () => {
    const r = dp.getBoundingClientRect();
    pop.size(Math.ceil(r.width), Math.ceil(r.height));
};

const ld = () => pop.dlget().then((list) => {
    const arr = list || [];
    const keep = new Set();
    arr.forEach((x) => {
        keep.add(x.id);
        const n = mp.get(x.id);
        if (n) upd(n, x);
        else {
            const nn = mk(x);
            mp.set(x.id, nn);
            dp.appendChild(nn.s);
            upd(nn, x);
        }
    });
    mp.forEach((n, id) => {
        if (!keep.has(id)) {
            n.s.remove();
            mp.delete(id);
        }
    });
    if (em) em.classList.toggle('hidden', arr.length > 0);
    ms();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ms).catch(ms);
}).catch(() => {
    if (em) em.classList.remove('hidden');
    ms();
});

ld();
window.addEventListener('load', ms);
setInterval(ld, 700);