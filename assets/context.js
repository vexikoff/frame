const ctx = document.getElementById('ctx');

const render = (items) => {
    ctx.innerHTML = '';
    items.forEach((it) => {
        const b = document.createElement('button');
        b.className = 'ctxitem';
        b.type = 'button';
        b.dataset.id = it.id;
        b.textContent = it.label;
        ctx.appendChild(b);
    });
    const pw = ctx.style.width;
    const ph = ctx.style.height;
    ctx.style.width = 'max-content';
    ctx.style.height = 'max-content';
    const cs = getComputedStyle(document.body);
    const ml = parseFloat(cs.marginLeft) || 0;
    const mr = parseFloat(cs.marginRight) || 0;
    const mt = parseFloat(cs.marginTop) || 0;
    const mb = parseFloat(cs.marginBottom) || 0;
    const r = ctx.getBoundingClientRect();
    const w = Math.ceil(r.width) + ml + mr;
    const h = Math.ceil(r.height) + mt + mb;
    ctx.style.width = pw;
    ctx.style.height = ph;
    menu.size(w, h, ml, mt);
};

menu.onitems(render);
menu.ready();

ctx.onclick = (e) => {
    const b = e.target.closest('.ctxitem');
    if (b) menu.act(b.dataset.id);
};

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') menu.close();
});