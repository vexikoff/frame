const si = document.getElementById('search');
const bt = document.querySelector('button');

const go = () => {
    const t = si.value.trim();
    if (!t) return;
    let u;
    if (/^(frame|https?):\/\//i.test(t)) u = t;
    else if (/^localhost(:\d+)?(\/\S*)?$/i.test(t)) u = 'http://' + t;
    else if (/^\S+\.\S{2,}(:\d+)?(\/\S*)?$/.test(t)) u = 'https://' + t;
    else u = 'https://www.google.com/search?q=' + encodeURIComponent(t);
    location.href = u;
};

bt.onclick = go;
si.onkeydown = (e) => {
    if (e.key === 'Enter') go();
};