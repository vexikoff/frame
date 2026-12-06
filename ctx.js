(() => {
    let ov = null;

    const kill = () => {
        if (ov) {
            ov.remove();
            ov = null;
        }
    };

    const place = (el, x, y, up) => {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        let px = x;
        let py = y;
        if (up && py + h > vh) py = up - h;
        if (px + w > vw) px = vw - w;
        if (py + h > vh) py = vh - h;
        if (px < 0) px = 0;
        if (py < 0) py = 0;
        el.style.left = px + 'px';
        el.style.top = py + 'px';
    };

    const mk = (entries, x, y, up) => {
        kill();
        const c = document.createElement('div');
        c.className = 'ctxc';
        const inner = document.createElement('div');
        inner.className = 'ctx';
        entries.forEach((en) => {
            const b = document.createElement('button');
            b.className = 'ctxitem';
            b.type = 'button';
            b.dataset.id = en.id;
            b.textContent = en.label;
            inner.appendChild(b);
        });
        c.appendChild(inner);
        document.body.appendChild(c);
        ov = c;
        place(c, x, y, up);
        return c;
    };

    const actwv = () => {
        const all = document.querySelectorAll('webview');
        for (let i = 0; i < all.length; i++) {
            if (all[i].style.opacity === '1') return all[i];
        }
        return all[0] || null;
    };

    frame.onctxopen((v) => {
        const wv = actwv();
        if (!wv) return;
        const r = wv.getBoundingClientRect();
        const x = r.left + wv.clientLeft + v.x;
        const y = r.top + wv.clientTop + v.y;
        const c = mk(v.items, x, y, 0);
        c.onclick = (e) => {
            const b = e.target.closest('.ctxitem');
            if (!b) return;
            frame.ctxact(b.dataset.id);
            kill();
        };
    });

    frame.onctxclose(kill);

    window.opensetmenu = () => {
        const sb = document.getElementById('settings');
        if (!sb) return;
        const r = sb.getBoundingClientRect();
        const entries = [
            { id: 'newfx', label: 'New tab' },
            { id: 'newwin', label: 'New window' },
            { id: 'downlx', label: 'Downloads' },
            { id: 'settinx', label: 'Settings' },
            { id: 'about', label: 'About Frame' },
            { id: 'aboutx', label: 'About FrameX' }
        ];
        const c = mk(entries, r.left, r.bottom + 4, r.top);
        c.onclick = (e) => {
            const b = e.target.closest('.ctxitem');
            if (!b) return;
            const id = b.dataset.id;
            kill();
            if (id === 'newfx') add(start);
            else if (id === 'newwin') frame.newwin();
            else if (id === 'settinx') add('frame://settings');
            else if (id === 'about') add('frame://about');
            else if (id === 'aboutx') add('frame://aboutx');
        };
    };

    document.addEventListener('mousedown', (e) => {
        if (ov && !ov.contains(e.target)) kill();
    });

    document.addEventListener('wheel', (e) => {
        if (ov && !ov.contains(e.target)) kill();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') kill();
    });
})();