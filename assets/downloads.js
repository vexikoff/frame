const q = (id) => document.getElementById(id);
const ds = q('ds');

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

const ld = () => sapi.dlget().then((r) => {
    ds.innerHTML = '';
    if (!r || !r.length) {
        ds.textContent = 'No downloads';
        return;
    }
    r.forEach((x) => {
        const d = document.createElement('div');
        const p = document.createElement('p');
        p.textContent = (x.name || x.url) + ' - ' + x.st + ' ' + Math.round((x.pr || 0) * 100) + '% ' + fb(x.rb) + ' / ' + fb(x.tb) + ' ' + (x.ti || '');
        const c = document.createElement('button');
        c.type = 'button';
        c.textContent = 'Cancel';
        c.onclick = () => sapi.dlcnc(x.id).then(ld);
        const s = document.createElement('button');
        s.type = 'button';
        s.textContent = 'Show';
        s.onclick = () => sapi.dlshw(x.id);
        d.appendChild(p);
        d.appendChild(c);
        d.appendChild(s);
        ds.appendChild(d);
    });
}).catch(() => {
    ds.textContent = 'No downloads';
});

ld();

setInterval(ld, 700);