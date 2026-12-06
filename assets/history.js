const q = (id) => document.getElementById(id);
const hl = q('hl');
const hs = q('hs');
const hc = q('hc');

let ar = [];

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

const tm = (ts) => new Date(ts).toTimeString().slice(0, 5);

const rd = () => {
    const f = (hs.value || '').toLowerCase();
    const rw = ar.filter((r) => !f || (r.title || '').toLowerCase().indexOf(f) !== -1 || r.url.toLowerCase().indexOf(f) !== -1);
    hl.innerHTML = '';
    if (!rw.length) {
        hl.textContent = 'History is empty or recording is off.';
        return;
    }
    let cd = '';
    rw.forEach((r) => {
        const d = dy(r.ts);
        if (d !== cd) {
            cd = d;
            const h = document.createElement('p');
            h.textContent = d;
            hl.appendChild(h);
        }
        const it = document.createElement('div');
        const t = document.createElement('p');
        t.textContent = (r.title || r.url) + ' ' + tm(r.ts);
        const u = document.createElement('p');
        u.textContent = r.url;
        const c = document.createElement('button');
        c.type = 'button';
        c.textContent = 'Remove';
        c.onclick = (e) => {
            e.stopPropagation();
            sapi.hdel(r.id).then(ld);
        };
        it.appendChild(t);
        it.appendChild(u);
        it.appendChild(c);
        it.onclick = () => sapi.hopn(r.url);
        hl.appendChild(it);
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