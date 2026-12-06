const oc = document.getElementById('ctxc');
const ic = document.getElementById('ctx');

let exiting = false;

const exit = () => {
    if (exiting) return;
    exiting = true;
    oc.classList.add('out');
};

oc.addEventListener('animationend', (e) => {
    if (exiting && e.target === oc) menu.gone();
});

const measure = () => {
    const r = oc.getBoundingClientRect();
    menu.size(Math.ceil(r.width), Math.ceil(r.height));
};

menu.ondata((v) => {
    ic.innerHTML = '';
    v.items.forEach((it) => {
        const b = document.createElement('button');
        b.className = 'ctxitem';
        b.type = 'button';
        b.dataset.id = it.id;
        b.textContent = it.label;
        ic.appendChild(b);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure).catch(measure);
    else measure();
});

menu.onexit(exit);
menu.ready();

oc.onclick = (e) => {
    const b = e.target.closest('.ctxitem');
    if (b) menu.act(b.dataset.id);
};

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') exit();
});