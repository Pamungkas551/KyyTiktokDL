// DOM Elements
const els = {
    input: document.getElementById('urlInput'),
    btn: document.getElementById('btnProcess'),
    loader: document.getElementById('loader'),
    result: document.getElementById('resultArea'),
    error: document.getElementById('errorMsg'),
    thumb: document.getElementById('thumbImg'),
    title: document.getElementById('titleTxt'),
    author: document.getElementById('authorTxt'),
    btnNoWm: document.getElementById('btnDownloadNoWm'),
    btnAudio: document.getElementById('btnDownloadAudio')
};

// --- Core Functions (Modified for Direct Download) ---

els.btn.addEventListener('click', handleProcess);
els.input.addEventListener('keypress', (e) => { if(e.key === 'Enter') handleProcess() });
els.input.addEventListener('paste', () => setTimeout(handleProcess, 500));

async function handleProcess() {
    const url = els.input.value.trim();
    if (!url) return showError('Harap masukkan tautan yang valid.');
    
    resetUI();
    showLoader(true);
    
    try {
        // Gunakan function fetch yang sudah terbukti working
        const data = await fetchVideoData(url);
        renderResult(data);
        addLog('System', `Success analyze: ${url.substring(0, 15)}...`);
    } catch (err) {
        console.error(err);
        renderFallback(url); // Fallback ke mode demo jika API limit, tanpa redirect
    } finally {
        showLoader(false);
    }
}

async function fetchVideoData(url) {
    // Menggunakan API publik TikWM
    try {
        const res = await fetch(`https://www.tikwm.com/api/?url=${encodeURIComponent(url)}`);
        const json = await res.json();
        if (json.code === 0 && json.data) return json.data;
        throw new Error('API Error');
    } catch (e) {
        throw e;
    }
}

function renderResult(data) {
    els.thumb.src = data.cover;
    els.title.textContent = data.title || 'TikTok Video';
    els.author.textContent = data.author?.nickname || '@user';

    // Logic Download yang sudah di-fix untuk download langsung
    els.btnNoWm.onclick = () => handleDownload(data.play, `tiktok-hd-${Date.now()}.mp4`);
    els.btnAudio.onclick = () => handleDownload(data.music, `tiktok-audio-${Date.now()}.mp3`);

    els.result.style.display = 'block';
}

function renderFallback(originalUrl) {
    // Mode aman jika API down, tampilkan placeholder tanpa redirect ke web lain
    els.thumb.src = 'https://placehold.co/600x600/121212/FFF?text=Video+Found';
    els.title.textContent = 'Mode Direct Link (API Sibuk)';
    els.author.textContent = '@User';
    
    // Hapus redirect, ganti dengan pesan error
    els.btnNoWm.onclick = () => showError('Download tidak tersedia saat ini. Coba lagi nanti.');
    els.btnNoWm.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Tidak Tersedia';
    
    els.result.style.display = 'block';
    showError('Traffic tinggi. Download sementara tidak tersedia.');
}

async function handleDownload(url, filename) {
    const btn = event.currentTarget;
    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Loading...';
    btn.disabled = true;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Network error');
        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(blobUrl);
        addLog('User', `Downloaded: ${filename}`);
    } catch (err) {
        // Jangan redirect ke web lain, tampilkan error saja
        showError('Download gagal. Periksa koneksi atau coba lagi.');
        console.error('Download error:', err);
    } finally {
        btn.innerHTML = originalHTML;
        btn.disabled = false;
    }
}

function showLoader(show) {
    els.loader.style.display = show ? 'block' : 'none';
    els.btn.disabled = show;
    if(show) els.btn.innerHTML = '<i class="fas fa-cog fa-spin"></i> Processing...';
    else els.btn.innerHTML = '<i class="fas fa-search"></i> Analisis Video';
}

function resetUI() {
    els.result.style.display = 'none';
    els.error.style.display = 'none';
}

function showError(msg) {
    els.error.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${msg}`;
    els.error.style.display = 'block';
}

/* --- VISUAL WIDGETS LOGIC (HANYA HIASAN) --- */

// 1. Random Visitor Counter
setInterval(() => {
    const el = document.getElementById('visitorCount');
    let current = parseInt(el.textContent.replace(/,/g, ''));
    const change = Math.floor(Math.random() * 20) - 10;
    el.textContent = (current + change).toLocaleString();
}, 3000);

// 2. Fake Activity Logger
const logs = document.getElementById('logContainer');
const actions = ['Downloaded video', 'Converted MP3', 'Analyzed link', 'Cached data'];
const countries = ['ID', 'US', 'MY', 'BR', 'SG'];

function addLog(user, action) {
    const item = document.createElement('div');
    item.className = 'log-item';
    const time = new Date().toLocaleTimeString('en-US', {hour12: false, hour: "2-digit", minute:"2-digit"});
    item.innerHTML = `
        <span class="log-time">[${time}]</span>
        <span class="log-text">${user}: ${action}</span>
    `;
    logs.insertBefore(item, logs.firstChild);
    if (logs.children.length > 8) logs.removeChild(logs.lastChild);
}

// Auto generate fake logs
setInterval(() => {
    const country = countries[Math.floor(Math.random() * countries.length)];
    const act = actions[Math.floor(Math.random() * actions.length)];
    const id = Math.floor(Math.random() * 9000) + 1000;
    addLog(`User-${id} (${country})`, act);
}, 2500);

// Initial Logs
addLog('System', 'Server TiktokDL v1.0 Ready');
addLog('System', 'API Connection Established');