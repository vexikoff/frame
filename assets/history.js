const q = (id) => document.getElementById(id);
const hl = q('hl');
const hs = q('hs');
const hc = q('hc');

let ar = [];

const tm = (ts) => new Date(ts).toTimeString().slice(0, 5);

const dy = (ts) => {
    const d = new Date(ts);
    const n = new Date();
    const a = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const b = new Date(n.getFullYear(), n.getMonth(), n.getDate());
    const f = Math.round((b - a) / 86400000);
    if (f === 0) return 'Today';
    if (f === 1) return 'Yesterday';
    return d.toLocaleDateString();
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

const card = (r) => {
    const c = document.createElement('div');
    c.className = 'hcard';

    const ic = document.createElement('img');
    ic.className = 'hicon';
    ic.alt = '';
    ic.src = r.fav || 'logo.png';
    ic.onerror = () => {
        ic.src = 'logo.png';
        ic.onerror = null;
    };

    const mn = document.createElement('div');
    mn.className = 'hmain';

    const tt = document.createElement('p');
    tt.className = 'htitle';
    tt.textContent = r.title || r.url;

    const ur = document.createElement('p');
    ur.className = 'hurl';
    ur.textContent = r.url;

    mn.appendChild(tt);
    mn.appendChild(ur);

    const mt = document.createElement('div');
    mt.className = 'hmeta';

    const wt = document.createElement('p');
    wt.className = 'htime';
    wt.textContent = tm(r.ts);

    const dl = document.createElement('button');
    dl.className = 'hdel';
    dl.type = 'button';
    dl.appendChild(mksvg());
    dl.onclick = (e) => {
        e.stopPropagation();
        sapi.hdel(r.id).then(ld);
    };

    mt.appendChild(wt);
    mt.appendChild(dl);

    c.appendChild(ic);
    c.appendChild(mn);
    c.appendChild(mt);
    c.onclick = () => sapi.hopn(r.url);
    return c;
};

const rd = () => {
    const f = (hs.value || '').toLowerCase();
    const rw = ar.filter((r) => !f || (r.title || '').toLowerCase().indexOf(f) !== -1 || r.url.toLowerCase().indexOf(f) !== -1);
    hl.innerHTML = '';
    if (!rw.length) {
        const em = document.createElement('p');
        em.className = 'hempty';
        em.textContent = ar.length ? 'Nothing found' : 'History is empty or recording is off';
        hl.appendChild(em);
        return;
    }
    let cd = '';
    rw.forEach((r) => {
        const d = dy(r.ts);
        if (d !== cd) {
            cd = d;
            const h = document.createElement('p');
            h.className = 'hday';
            h.textContent = d;
            hl.appendChild(h);
        }
        hl.appendChild(card(r));
    });
};

const ld = () => sapi.hget().then((r) => {
    ar = r || [];
    rd();
}).catch(() => {
    ar = [];
    rd();
});

hs.oninput = rd;
hc.onclick = () => sapi.hclr().then(ld);

ld();