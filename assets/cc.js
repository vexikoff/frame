(() => {
    const init = () => {
        const up = document.getElementById('upp');
        const dn = document.getElementById('downn');
        const vk = document.querySelector('.header');

        if (!up || !dn || !vk) return;

        const sync = () => {
            const on = vk.classList.contains('width');
            up.classList.toggle('hidden', on);
            dn.classList.toggle('hidden', !on);
        };

        const tog = () => {
            vk.classList.toggle('width');
            sync();
        };

        up.onclick = tog;
        dn.onclick = tog;

        sync();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();