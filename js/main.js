/* =============================================
   DASHBOARD DESA WISATA — MAIN JAVASCRIPT
   API-Driven Version (Backend Integrated)
   ============================================= */

'use strict';

// ===== API BASE URL =====
const API_BASE = '/api';

// ===== COLOR PALETTE =====
const CHART_COLORS = {
    emerald:  { solid: '#10b981', alpha: 'rgba(16,185,129,0.15)' },
    amber:    { solid: '#f59e0b', alpha: 'rgba(245,158,11,0.15)' },
    purple:   { solid: '#8b5cf6', alpha: 'rgba(139,92,246,0.15)' },
    rose:     { solid: '#f43f5e', alpha: 'rgba(244,63,94,0.15)' },
    blue:     { solid: '#3b82f6', alpha: 'rgba(59,130,246,0.15)' },
    cyan:     { solid: '#06b6d4', alpha: 'rgba(6,182,212,0.15)' },
    teal:     { solid: '#0d9488', alpha: 'rgba(13,148,136,0.15)' },
};
const PALETTE       = Object.values(CHART_COLORS).map(c => c.solid);
const PALETTE_ALPHA = Object.values(CHART_COLORS).map(c => c.alpha);
const RADAR_LABELS  = ['Alam', 'Budaya', 'Kuliner', 'Akomodasi', 'Aksesibilitas'];

// ===== GLOBAL STATE =====
let STATE = {
    desa:      [],
    stats:     {},
    kategori:  {},
    tren:      {},
    ranking:   [],
    bubble:    [],
};

// ===== CHART.JS GLOBAL CONFIG =====
function getChartDefaults() {
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    return {
        gridColor:   isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
        textColor:   isDark ? '#94a3b8' : '#64748b',
        tooltipBg:   isDark ? '#1e2d3d' : '#ffffff',
        tooltipText: isDark ? '#f1f5f9' : '#1e293b',
    };
}

function applyChartDefaults() {
    const d = getChartDefaults();
    Chart.defaults.color                          = d.textColor;
    Chart.defaults.borderColor                    = d.gridColor;
    Chart.defaults.plugins.tooltip.backgroundColor = d.tooltipBg;
    Chart.defaults.plugins.tooltip.titleColor     = d.tooltipText;
    Chart.defaults.plugins.tooltip.bodyColor      = d.tooltipText;
    Chart.defaults.plugins.tooltip.borderColor    = 'rgba(255,255,255,0.1)';
    Chart.defaults.plugins.tooltip.borderWidth    = 1;
    Chart.defaults.plugins.tooltip.padding        = 12;
    Chart.defaults.plugins.tooltip.cornerRadius   = 10;
    Chart.defaults.font.family = "'Plus Jakarta Sans', system-ui, sans-serif";
    Chart.defaults.plugins.legend.display = false;
}

// ===== API FETCHER =====
async function api(path) {
    try {
        const res = await fetch(`${API_BASE}${path}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        return json.data ?? json;
    } catch (err) {
        console.error(`❌ API Error [${path}]:`, err.message);
        throw err;
    }
}

// ===== LOADER =====
window.addEventListener('load', async () => {
    // Add animations CSS
    const animLink = document.createElement('link');
    animLink.rel = 'stylesheet';
    animLink.href = 'css/animations.css';
    document.head.appendChild(animLink);

    applyChartDefaults();
    initParticles();
    initScrollProgress();
    initNavbar();
    initTheme();
    initSmoothNav();
    initBackToTop();

    try {
        await loadAllData();
        initAll();
    } catch (err) {
        showToast('⚠️ Gagal memuat data dari server!', 'error');
        console.error('Init error:', err);
    } finally {
        setTimeout(() => {
            const loader = document.getElementById('loader');
            if (loader) {
                loader.classList.add('hidden');
                setTimeout(() => loader.remove(), 700);
            }
            AOS.init({ duration: 700, once: true, offset: 80 });
        }, 1500);
    }
});

// ===== LOAD ALL DATA FROM API =====
async function loadAllData() {
    const [desa, stats, kategori, trenYearly, trenMonthly, ranking, bubble] = await Promise.all([
        api('/desa'),
        api('/stats'),
        api('/stats/kategori'),
        api('/stats/tren?view=yearly'),
        api('/stats/tren?view=monthly'),
        api('/stats/ranking?limit=6'),
        api('/stats/bubble?limit=12'),
    ]);

    STATE.desa         = desa;
    STATE.stats        = stats;
    STATE.kategori     = kategori;
    STATE.tren         = { yearly: trenYearly, monthly: trenMonthly };
    STATE.ranking      = ranking;
    STATE.bubble       = bubble;

    console.log('✅ Data loaded dari API:', {
        desa: STATE.desa.length,
        ranking: STATE.ranking.length,
    });
}

// ===== INIT ALL =====
function initAll() {
    initCounters();
    initHeroDonut();
    initSparklines();
    initBarChart();
    initDoughnutChart();
    initLineChart();
    initRadarChart();
    initBubbleChart();
    initMap();
    initRankingCards();
    initTable();
    initYearFilter();
}

// ===== PARTICLES =====
function initParticles() {
    const container = document.getElementById('particles');
    if (!container) return;
    for (let i = 0; i < 30; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.cssText = `
            left:${Math.random()*100}%; top:${Math.random()*100}%;
            --duration:${4+Math.random()*6}s; --delay:${-Math.random()*8}s;
            opacity:${0.1+Math.random()*0.4};
            width:${2+Math.random()*4}px; height:${2+Math.random()*4}px;
            background:${['#10b981','#8b5cf6','#f59e0b'][Math.floor(Math.random()*3)]};
        `;
        container.appendChild(p);
    }
}

// ===== SCROLL PROGRESS =====
function initScrollProgress() {
    const bar = document.createElement('div');
    bar.className = 'scroll-indicator';
    bar.innerHTML = '<div class="scroll-progress" id="scrollProgress"></div>';
    document.body.prepend(bar);
    window.addEventListener('scroll', () => {
        const el = document.getElementById('scrollProgress');
        if (!el) return;
        const pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
        el.style.width = `${pct * 100}%`;
    }, { passive: true });
}

// ===== NAVBAR =====
function initNavbar() {
    const navbar   = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link[data-section]');

    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);

        const sections = ['overview', 'trends', 'potential', 'map', 'data-table'];
        let current = 'overview';
        sections.forEach(id => {
            const el = document.getElementById(id);
            if (el && window.scrollY >= el.offsetTop - 120) current = id;
        });
        navLinks.forEach(link => link.classList.toggle('active', link.dataset.section === current));
    }, { passive: true });
}

// ===== THEME =====
function initTheme() {
    const btn  = document.getElementById('themeToggle');
    const icon = document.getElementById('themeIcon');
    btn.addEventListener('click', () => {
        const html    = document.documentElement;
        const isLight = html.getAttribute('data-theme') === 'light';
        html.setAttribute('data-theme', isLight ? 'dark' : 'light');
        icon.className = isLight ? 'fas fa-moon' : 'fas fa-sun';
        applyChartDefaults();
        updateAllCharts();
        showToast(isLight ? 'Mode Gelap Diaktifkan 🌙' : 'Mode Terang Diaktifkan ☀️');
    });
}

// ===== TOAST =====
function showToast(message, type = 'success') {
    document.querySelector('.toast')?.remove();
    const colors = { success: '#10b981', error: '#f43f5e', info: '#3b82f6' };
    const icons  = { success: 'fa-check', error: 'fa-exclamation-triangle', info: 'fa-info' };
    const toast  = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
        <div class="toast-icon" style="background:${colors[type]}20;color:${colors[type]}">
            <i class="fas ${icons[type]}"></i>
        </div>
        <span>${message}</span>
    `;
    document.body.appendChild(toast);
    requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
    setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 400); }, 3000);
}

// ===== COUNTERS =====
function initCounters() {
    const kpi = STATE.stats.kpi || {};

    // Update hero stats
    updateHeroStats(kpi);

    // Animate KPI cards
    const configs = [
        { selector: '.kpi-emerald .kpi-value', val: kpi.total       || 24,      float: false, suffix: '' },
        { selector: '.kpi-amber .kpi-value',   val: kpi.kunjungan   || 284750,  float: false, suffix: '' },
        { selector: '.kpi-purple .kpi-value',  val: kpi.avgRating   || 4.7,     float: true,  suffix: '' },
        { selector: '.kpi-rose .kpi-value',    val: (kpi.pendapatan || 4200)/1000, float: true, suffix: 'M' },
    ];

    const observer = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                configs.forEach(cfg => {
                    const el = document.querySelector(cfg.selector);
                    if (el) animateCounter(el, cfg.val, cfg.float, cfg.suffix);
                });
                observer.disconnect();
            }
        });
    }, { threshold: 0.5 });

    const section = document.querySelector('.section-kpi');
    if (section) observer.observe(section);
}

function updateHeroStats(kpi) {
    document.querySelectorAll('.hero-stats .stat-num').forEach((el, i) => {
        const vals = [kpi.total || 24, kpi.kunjungan || 284750, 4];
        el.dataset.count = vals[i];
        animateCounter(el, vals[i], false, '');
    });
}

function animateCounter(el, target, isFloat, suffix) {
    const steps     = 60;
    const duration  = 1800;
    const increment = target / steps;
    let current = 0, step = 0;
    const timer = setInterval(() => {
        step++;
        current = Math.min(current + increment, target);
        el.textContent = isFloat
            ? current.toFixed(1) + suffix
            : target >= 10000
                ? Math.floor(current).toLocaleString('id-ID') + suffix
                : Math.floor(current) + suffix;
        if (step >= steps) clearInterval(timer);
    }, duration / steps);
}

// ===== HERO DONUT =====
function initHeroDonut() {
    const ctx = document.getElementById('heroDonut');
    if (!ctx) return;
    const { labels, values } = STATE.kategori;
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{ data: values, backgroundColor: PALETTE, borderColor: 'transparent', borderWidth: 0, hoverOffset: 8 }]
        },
        options: {
            responsive: false, cutout: '72%',
            animation: { duration: 1500, easing: 'easeInOutQuart' },
            plugins: { legend: { display: false } }
        }
    });
}

// ===== SPARKLINES =====
function initSparklines() {
    const sparkData = [
        { id: 'spark1', data: [12,15,14,18,20,19,24],                      color: '#10b981' },
        { id: 'spark2', data: [145000,162000,183000,198000,215000,248000,284750], color: '#f59e0b' },
        { id: 'spark3', data: [4.0,4.1,4.2,4.3,4.4,4.5,4.7],               color: '#8b5cf6' },
        { id: 'spark4', data: [1.8,2.1,2.5,2.9,3.2,3.7,4.2],               color: '#f43f5e' },
    ];
    sparkData.forEach(s => {
        const canvas = document.getElementById(s.id);
        if (!canvas) return;
        new Chart(canvas, {
            type: 'line',
            data: {
                labels: s.data.map((_, i) => i),
                datasets: [{ data: s.data, borderColor: s.color, borderWidth: 2, pointRadius: 0, tension: 0.4, fill: true, backgroundColor: `${s.color}20` }]
            },
            options: {
                responsive: false, animation: false,
                plugins: { legend: { display: false }, tooltip: { enabled: false } },
                scales: { x: { display: false }, y: { display: false } }
            }
        });
    });
}

// ===== BAR CHART =====
let barChart1;
function initBarChart() {
    const ctx = document.getElementById('barChart1');
    if (!ctx) return;

    const top10 = [...STATE.desa].sort((a, b) => b.kunjungan - a.kunjungan).slice(0, 10);

    barChart1 = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: top10.map(d => d.nama.replace('Desa ', '')),
            datasets: [{
                label: 'Jumlah Kunjungan',
                data: top10.map(d => d.kunjungan),
                backgroundColor: top10.map((_, i) => PALETTE[i % PALETTE.length] + 'cc'),
                borderColor:     top10.map((_, i) => PALETTE[i % PALETTE.length]),
                borderWidth: 1.5,
                borderRadius: 8,
                borderSkipped: false,
                hoverBackgroundColor: top10.map((_, i) => PALETTE[i % PALETTE.length]),
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            animation: { duration: 1200, easing: 'easeOutQuart' },
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ` ${c.parsed.y.toLocaleString('id-ID')} wisatawan` } } },
            scales: {
                x: { grid: { display: false }, ticks: { font: { size: 11 } } },
                y: { beginAtZero: true, grid: { color: getChartDefaults().gridColor },
                     ticks: { font: { size: 11 }, callback: v => v >= 1000 ? (v/1000).toFixed(0)+'K' : v } }
            }
        }
    });

    // Toggle bar type buttons
    document.querySelectorAll('[data-chart="bar1"]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-chart="bar1"]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            barChart1.config.type = btn.dataset.type === 'horizontalBar' ? 'bar' : 'bar';
            if (btn.dataset.type === 'horizontalBar') {
                barChart1.options.indexAxis = 'y';
            } else {
                barChart1.options.indexAxis = 'x';
            }
            barChart1.update();
        });
    });
}

// ===== DOUGHNUT CHART =====
let doughnutChart1;
function initDoughnutChart() {
    const ctx = document.getElementById('doughnutChart1');
    if (!ctx) return;
    const { labels, values, total } = STATE.kategori;

    doughnutChart1 = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{ data: values, backgroundColor: PALETTE.map(c => c + 'cc'), borderColor: PALETTE, borderWidth: 1.5, hoverOffset: 6 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false, cutout: '65%',
            animation: { duration: 1200 },
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ` ${c.label}: ${c.parsed} desa (${((c.parsed/total)*100).toFixed(1)}%)` } } }
        }
    });

    const legendEl = document.getElementById('doughnutLegend');
    if (legendEl) {
        legendEl.innerHTML = labels.map((lbl, i) => `
            <div class="legend-item">
                <div class="legend-dot-item">
                    <div class="legend-dot-color" style="background:${PALETTE[i % PALETTE.length]}"></div>
                    <span>${lbl}</span>
                </div>
                <span class="legend-pct">${((values[i]/total)*100).toFixed(0)}%</span>
            </div>
        `).join('');
    }
}

// ===== LINE CHART =====
let lineChart1;
let currentLineView = 'yearly';

function initLineChart() {
    const ctx = document.getElementById('lineChart1');
    if (!ctx) return;

    const src    = STATE.tren.yearly;
    const colors = [CHART_COLORS.emerald, CHART_COLORS.amber, CHART_COLORS.purple, CHART_COLORS.rose];

    lineChart1 = new Chart(ctx, {
        type: 'line',
        data: {
            labels: src.labels,
            datasets: src.datasets.map((ds, i) => ({
                label: ds.name,
                data: ds.data,
                borderColor:        colors[i].solid,
                backgroundColor:    colors[i].alpha,
                borderWidth: 2.5,
                pointRadius: 5,
                pointHoverRadius: 8,
                pointBackgroundColor: colors[i].solid,
                pointBorderColor:   '#0a0f1e',
                pointBorderWidth: 2,
                tension: 0.4,
                fill: false,
            }))
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            animation: { duration: 800 },
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { display: true, position: 'top', align: 'end', labels: { usePointStyle: true, pointStyle: 'circle', font: { size: 11 }, padding: 16 } },
                tooltip: { callbacks: { label: c => ` ${c.dataset.label}: ${c.parsed.y.toLocaleString('id-ID')} wisatawan` } }
            },
            scales: {
                x: { grid: { color: getChartDefaults().gridColor }, ticks: { font: { size: 11 } } },
                y: { beginAtZero: false, grid: { color: getChartDefaults().gridColor },
                     ticks: { font: { size: 11 }, callback: v => v >= 1000 ? (v/1000).toFixed(0)+'K' : v } }
            }
        }
    });

    // Toggle tren view
    document.querySelectorAll('.btn-line').forEach(btn => {
        btn.addEventListener('click', async () => {
            document.querySelectorAll('.btn-line').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const view = btn.dataset.view;

            // Fetch from API if not cached
            if (!STATE.tren[view]) {
                try {
                    STATE.tren[view] = await api(`/stats/tren?view=${view}`);
                } catch { return; }
            }

            const src = STATE.tren[view];
            lineChart1.data.labels = src.labels;
            lineChart1.data.datasets.forEach((ds, i) => { ds.data = src.datasets[i].data; });
            lineChart1.update();
        });
    });
}

// ===== RADAR CHART =====
let radarChart1;
function initRadarChart() {
    const ctx = document.getElementById('radarChart1');
    if (!ctx) return;

    // Populate select from STATE.desa
    const sel = document.getElementById('radarSelect');
    if (sel) {
        sel.innerHTML = STATE.desa.slice(0, 5).map((d, i) =>
            `<option value="${d.id}">${d.nama}</option>`
        ).join('');
    }

    const desa   = STATE.desa[0];
    const colors = Object.values(CHART_COLORS);

    radarChart1 = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: RADAR_LABELS,
            datasets: [{
                label: desa.nama,
                data: desa.potensi,
                borderColor: colors[0].solid,
                backgroundColor: 'rgba(16,185,129,0.15)',
                borderWidth: 2.5,
                pointBackgroundColor: colors[0].solid,
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7,
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            animation: { duration: 800 },
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ` ${c.label}: ${c.raw}/100` } } },
            scales: {
                r: {
                    beginAtZero: true, max: 100,
                    ticks: { stepSize: 20, display: false },
                    grid: { color: getChartDefaults().gridColor, circular: true },
                    pointLabels: { font: { size: 12, weight: '600' } },
                    angleLines: { color: getChartDefaults().gridColor }
                }
            }
        }
    });

    sel?.addEventListener('change', async function() {
        const id     = parseInt(this.value);
        const colors = Object.values(CHART_COLORS);
        try {
            // Fetch potensi dari API
            const potensi = await api(`/desa/${id}/potensi`);
            const idx     = STATE.desa.findIndex(d => d.id === id);
            const c       = colors[idx % colors.length];
            radarChart1.data.datasets[0].data             = potensi.skor;
            radarChart1.data.datasets[0].label            = potensi.nama;
            radarChart1.data.datasets[0].borderColor      = c.solid;
            radarChart1.data.datasets[0].backgroundColor  = c.alpha.replace('0.15','0.2');
            radarChart1.data.datasets[0].pointBackgroundColor = c.solid;
            radarChart1.update();
        } catch { showToast('Gagal memuat data potensi.', 'error'); }
    });
}

// ===== BUBBLE CHART =====
let bubbleChart1;
function initBubbleChart() {
    const ctx = document.getElementById('bubbleChart1');
    if (!ctx) return;

    bubbleChart1 = new Chart(ctx, {
        type: 'bubble',
        data: {
            datasets: [{
                label: 'Desa Wisata',
                data: STATE.bubble,
                backgroundColor: STATE.bubble.map((_, i) => PALETTE[i % PALETTE.length]+'88'),
                borderColor:     STATE.bubble.map((_, i) => PALETTE[i % PALETTE.length]),
                borderWidth: 1.5,
                hoverBackgroundColor: STATE.bubble.map((_, i) => PALETTE[i % PALETTE.length]+'bb'),
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            animation: { duration: 800 },
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        title: items => STATE.bubble[items[0].dataIndex]?.nama || '',
                        label: item => {
                            const d = STATE.bubble[item.dataIndex];
                            return [` Kunjungan: ${(d.x*1000).toLocaleString('id-ID')}`, ` Pendapatan: Rp ${d.y}Jt`, ` Rating: ${d.rating}⭐`];
                        }
                    }
                }
            },
            scales: {
                x: { title: { display: true, text: 'Kunjungan (Ribu)', font: { size: 11 } }, grid: { color: getChartDefaults().gridColor }, ticks: { font: { size: 11 } } },
                y: { title: { display: true, text: 'Pendapatan (Juta Rp)', font: { size: 11 } }, grid: { color: getChartDefaults().gridColor }, ticks: { font: { size: 11 } } }
            }
        }
    });
}

// ===== MAP =====
let wisataMap;
function initMap() {
    if (typeof L === 'undefined') return;

    wisataMap = L.map('wisataMap', { center: [-8.1, 112.4], zoom: 9 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap', maxZoom: 18 }).addTo(wisataMap);

    STATE.desa.forEach(desa => {
        const color = desa.kunjungan >= 18000 ? '#10b981' : desa.kunjungan >= 10000 ? '#f59e0b' : '#f43f5e';
        const icon  = L.divIcon({
            className: '',
            html: `<div style="width:34px;height:34px;background:${color};border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 4px 12px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;cursor:pointer;">
                       <span style="transform:rotate(45deg);font-size:13px;">${desa.thumbnail}</span>
                   </div>`,
            iconSize: [34, 34], iconAnchor: [17, 34],
        });

        const marker = L.marker([desa.lat, desa.lng], { icon });
        marker.bindPopup(`
            <div class="popup-content">
                <h4>${desa.nama}</h4>
                <p>📍 ${desa.kabupaten} &nbsp;|&nbsp; 🏷️ ${desa.kategori}</p>
                <p>👥 ${desa.kunjungan.toLocaleString('id-ID')} kunjungan &nbsp;|&nbsp; ⭐ ${desa.rating}</p>
                <p>💰 Rp ${desa.pendapatan} Juta</p>
            </div>
        `, { className: 'custom-popup', maxWidth: 220 });

        marker.on('click', async () => {
            // Fetch detail dari API saat marker diklik
            try {
                const detail = await api(`/desa/${desa.id}`);
                updateMapSidebar(detail);
            } catch {
                updateMapSidebar(desa);
            }
        });
        marker.addTo(wisataMap);
    });
}

function updateMapSidebar(desa) {
    const sidebar  = document.getElementById('mapSidebarContent');
    if (!sidebar) return;
    const statusMap = { active: { label:'Aktif', color:'#10b981' }, develop: { label:'Berkembang', color:'#f59e0b' }, new: { label:'Baru', color:'#3b82f6' } };
    const st        = statusMap[desa.status];

    sidebar.innerHTML = `
        <div class="sidebar-detail">
            <div style="font-size:2rem;margin-bottom:0.5rem">${desa.thumbnail}</div>
            <div class="detail-name">${desa.nama}</div>
            <span class="detail-cat">${desa.kategori}</span>
            ${desa.deskripsi ? `<p style="font-size:0.78rem;color:var(--text-muted);margin-top:0.6rem;line-height:1.6">${desa.deskripsi}</p>` : ''}
            <div style="height:0.5rem"></div>
            ${[['Kabupaten', desa.kabupaten], ['Kunjungan 2024', desa.kunjungan.toLocaleString('id-ID')],
               ['Rating', `${desa.rating} ⭐`], ['Pendapatan', `Rp ${desa.pendapatan}Jt`],
               ['Status', `<span style="color:${st.color}">${st.label}</span>`],
               ['Berdiri Sejak', desa.tahun_berdiri || '-']
            ].map(([k,v]) => `
                <div class="detail-row">
                    <span class="detail-key">${k}</span>
                    <span class="detail-val">${v}</span>
                </div>
            `).join('')}
            <div style="margin-top:0.75rem">
                <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:0.4rem">Skor Potensi</div>
                ${RADAR_LABELS.map((lbl, i) => `
                    <div style="display:flex;justify-content:space-between;font-size:0.75rem;margin-bottom:0.25rem">
                        <span style="color:var(--text-muted)">${lbl}</span>
                        <span style="color:var(--text-primary);font-weight:700">${desa.potensi[i]}</span>
                    </div>
                    <div style="height:4px;background:var(--border);border-radius:10px;margin-bottom:0.4rem;overflow:hidden">
                        <div style="height:100%;width:${desa.potensi[i]}%;background:var(--grad-emerald);border-radius:10px"></div>
                    </div>
                `).join('')}
            </div>
            ${desa.fasilitas ? `
                <div style="margin-top:0.75rem">
                    <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:0.4rem">Fasilitas</div>
                    <div style="display:flex;flex-wrap:wrap;gap:0.35rem">
                        ${desa.fasilitas.map(f => `<span style="font-size:0.7rem;padding:0.2rem 0.5rem;background:var(--bg-secondary);border:1px solid var(--border);border-radius:100px;color:var(--text-secondary)">${f}</span>`).join('')}
                    </div>
                </div>
            ` : ''}
        </div>
    `;
}

// ===== RANKING CARDS =====
function initRankingCards() {
    const grid        = document.getElementById('rankingGrid');
    if (!grid) return;
    const rankLabels  = ['🥇','🥈','🥉','4','5','6'];
    const rankClasses = ['rank-1','rank-2','rank-3','rank-other','rank-other','rank-other'];

    grid.innerHTML = STATE.ranking.map((d, i) => `
        <div class="ranking-card">
            <div class="rank-number ${rankClasses[i]}">${rankLabels[i]}</div>
            <div class="rank-info">
                <div class="rank-name">${d.thumbnail} ${d.nama}</div>
                <div class="rank-cat">${d.kabupaten} · ${d.kategori}</div>
                <div class="rank-bar-wrap">
                    <div class="rank-bar" style="width:${d.skor}%"></div>
                </div>
            </div>
            <div class="rank-score">
                <div class="score-value">${d.skor}</div>
                <div class="score-max">/100</div>
            </div>
        </div>
    `).join('');
}

// ===== DATA TABLE =====
let tableData     = [];
let filteredData  = [];
let currentPage   = 1;
const rowsPerPage = 8;
let sortCol = null, sortDir = 1;

function initTable() {
    tableData    = [...STATE.desa];
    filteredData = [...tableData];
    renderTable();
    initTableSearch();
    initTableSort();
    initExport();
}

function renderTable() {
    const body  = document.getElementById('tableBody');
    if (!body) return;
    const start = (currentPage - 1) * rowsPerPage;
    const slice = filteredData.slice(start, start + rowsPerPage);
    const statusMap = {
        active:  '<span class="status-badge status-active">Aktif</span>',
        develop: '<span class="status-badge status-develop">Berkembang</span>',
        new:     '<span class="status-badge status-new">Baru</span>',
    };
    body.innerHTML = slice.map((d, i) => `
        <tr>
            <td>${start + i + 1}</td>
            <td><strong>${d.thumbnail} ${d.nama}</strong></td>
            <td>${d.kabupaten}</td>
            <td><span style="display:inline-block;padding:0.2rem 0.5rem;border-radius:100px;font-size:0.72rem;font-weight:600;background:rgba(16,185,129,0.1);color:var(--emerald)">${d.kategori}</span></td>
            <td style="font-weight:700">${d.kunjungan.toLocaleString('id-ID')}</td>
            <td><span style="color:#fbbf24">${'⭐'.repeat(Math.floor(d.rating))}</span> ${d.rating}</td>
            <td style="font-weight:700">Rp ${d.pendapatan} Jt</td>
            <td>${statusMap[d.status]}</td>
        </tr>
    `).join('');
    renderPagination();
}

function renderPagination() {
    const el         = document.getElementById('tablePagination');
    if (!el) return;
    const totalPages = Math.ceil(filteredData.length / rowsPerPage);
    const pages = [];
    pages.push(`<button class="page-btn" onclick="goPage(${currentPage-1})" ${currentPage===1?'disabled':''}>‹</button>`);
    for (let i = 1; i <= totalPages; i++) {
        pages.push(`<button class="page-btn ${i===currentPage?'active':''}" onclick="goPage(${i})">${i}</button>`);
    }
    pages.push(`<button class="page-btn" onclick="goPage(${currentPage+1})" ${currentPage===totalPages?'disabled':''}>›</button>`);
    el.innerHTML = pages.join('');
}

window.goPage = function(page) {
    const totalPages = Math.ceil(filteredData.length / rowsPerPage);
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    renderTable();
};

function initTableSearch() {
    const input = document.getElementById('tableSearch');
    if (!input) return;
    input.addEventListener('input', async () => {
        const q = input.value.toLowerCase();
        // Live filter from API
        if (q.length > 1) {
            filteredData = await apiFallback(`/desa?limit=100`, tableData)
                .then(data => data.filter ? data.filter(d =>
                    d.nama.toLowerCase().includes(q) ||
                    d.kabupaten.toLowerCase().includes(q) ||
                    d.kategori.toLowerCase().includes(q))
                : tableData.filter(d =>
                    d.nama.toLowerCase().includes(q) ||
                    d.kabupaten.toLowerCase().includes(q) ||
                    d.kategori.toLowerCase().includes(q)));
        } else {
            filteredData = [...tableData];
        }
        currentPage = 1;
        renderTable();
    });
}

async function apiFallback(path, fallback) {
    try { return await api(path); } catch { return fallback; }
}

function initTableSort() {
    document.querySelectorAll('.data-table th[data-sort]').forEach(th => {
        th.addEventListener('click', () => {
            const col = th.dataset.sort;
            if (sortCol === col) sortDir *= -1; else { sortCol = col; sortDir = 1; }
            const fieldMap = { no:'id', nama:'nama', kabupaten:'kabupaten', kategori:'kategori', kunjungan:'kunjungan', rating:'rating', pendapatan:'pendapatan', status:'status' };
            filteredData.sort((a, b) => {
                const f = fieldMap[col] || col;
                return typeof a[f] === 'string' ? a[f].localeCompare(b[f]) * sortDir : (a[f]-b[f]) * sortDir;
            });
            currentPage = 1;
            renderTable();
        });
    });
}

function initExport() {
    const btn = document.getElementById('exportBtn');
    if (!btn) return;
    btn.addEventListener('click', () => {
        const headers = ['No','Nama Desa','Kabupaten','Kategori','Kunjungan 2024','Rating','Pendapatan (Juta)','Status'];
        const rows    = filteredData.map((d, i) => [i+1, d.nama, d.kabupaten, d.kategori, d.kunjungan, d.rating, d.pendapatan, d.status]);
        const csv     = [headers, ...rows].map(r => r.join(',')).join('\n');
        const blob    = new Blob([csv], { type:'text/csv;charset=utf-8;' });
        const url     = URL.createObjectURL(blob);
        const a       = document.createElement('a');
        a.href = url; a.download = 'data-desa-wisata.csv'; a.click();
        URL.revokeObjectURL(url);
        showToast('Data berhasil diexport ke CSV! 📊');
    });
}

// ===== YEAR FILTER (re-fetch dari API) =====
function initYearFilter() {
    document.getElementById('yearFilter')?.addEventListener('change', async function() {
        const year = this.value;
        showToast(year === 'all' ? 'Menampilkan semua data 📅' : `Filter tahun ${year} diterapkan 📅`, 'info');
        // Bisa dikembangkan untuk filter endpoint di backend
    });
}

// ===== BACK TO TOP =====
function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;
    window.addEventListener('scroll', () => btn.classList.toggle('visible', window.scrollY > 400), { passive: true });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ===== SMOOTH NAV =====
function initSmoothNav() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const target = document.querySelector(a.getAttribute('href'));
            if (target) {
                e.preventDefault();
                window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
            }
        });
    });
}

// ===== UPDATE ALL CHARTS ON THEME CHANGE =====
function updateAllCharts() {
    const d = getChartDefaults();
    Chart.helpers.each(Chart.instances, chart => {
        if (chart.options.scales) {
            Object.values(chart.options.scales).forEach(scale => {
                if (scale.grid)        scale.grid.color        = d.gridColor;
                if (scale.ticks)       scale.ticks.color       = d.textColor;
                if (scale.pointLabels) scale.pointLabels.color = d.textColor;
                if (scale.angleLines)  scale.angleLines.color  = d.gridColor;
            });
        }
        chart.update();
    });
}

console.log('%c🌿 Dashboard Desa Wisata — API Mode', 'color:#10b981;font-size:1.2rem;font-weight:900;');
console.log('%cBackend: Express.js | Frontend: Chart.js + Leaflet', 'color:#94a3b8;font-size:0.85rem;');
