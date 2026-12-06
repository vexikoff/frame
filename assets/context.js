const q = (id) => document.getElementById(id);
const oc = q('ctxc');
const ic = q('ctx');

const ms = () => {
    if (!oc) return;
    const r = oc.getBoundingClientRect();
    menu.size(Math.ceil(r.width), Math.ceil(r.height));
};

menu.ondata((v) => {
    if (!ic) return;
    ic.innerHTML = '';
    v.items.forEach((it) => {
        const b = document.createElement('button');
        b.className = 'ctxitem';
        b.type = 'button';
        b.id = it.id;
        b.textContent = it.label;
        ic.appendChild(b);
    });
    ms();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ms).catch(ms);
});

window.addEventListener('load', ms);

menu.ready();

if (oc) oc.onclick = (e) => {
    const b = e.target.closest('.ctxitem');
    if (b) menu.act(b.id);
};

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') menu.close();
});