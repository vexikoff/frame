(() => {
    const init = () => {
        const vk = document.querySelector('.vkrl');
        const br = document.querySelector('.browse');
        const lf = document.getElementById('left');
        const rt = document.getElementById('right');

        if (!vk || !br || !lf || !rt) return;

        const sync = (open) => {
            vk.style.display = open ? '' : 'none';
            br.style.left = open ? '' : '4px';
            lf.classList.toggle('hidden', !open);
            rt.classList.toggle('hidden', open);
        };

        const tog = () => {
            sync(vk.style.display === 'none');
        };

        lf.onclick = tog;
        rt.onclick = tog;

        sync(true);
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();