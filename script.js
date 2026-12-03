// ═══════════════════════════════════════════
// EDITORIAL PORTFOLIO — Script
// ═══════════════════════════════════════════

// Set current year
document.getElementById('year').textContent = new Date().getFullYear();

// Color helper
function hexToRgba(hex, alpha) {
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
    const num = parseInt(hex, 16);
    return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
}

// ─── Custom Cursor (Transparent with Border) ───
const cursor = document.querySelector('.cursor');
const cursorLabel = document.querySelector('.cursor__label');

if (cursor && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let mouseX = -100;
    let mouseY = -100;
    let cursorX = -100;
    let cursorY = -100;
    let isMoving = false;
    let activeHoverEl = null;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (!isMoving) {
            cursorX = mouseX;
            cursorY = mouseY;
            cursor.classList.add('visible');
            isMoving = true;
        }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
        cursor.classList.remove('visible');
        isMoving = false;
        activeHoverEl = null;
    });

    document.addEventListener('mouseenter', () => {
        cursor.classList.add('visible');
        isMoving = true;
    });

    // Stable hover detection — avoids any glitching / re-triggering across child nodes
    document.addEventListener('mouseover', (e) => {
        const target = e.target.closest('a, button, .theme-dot, .layer__strip, .menu__link');
        if (target === activeHoverEl) return;
        activeHoverEl = target;

        if (target) {
            cursor.classList.add('hover');
            const label = target.dataset.cursor || (target.tagName === 'A' ? 'Open' : '');
            cursorLabel.textContent = label;
        } else {
            cursor.classList.remove('hover');
            cursorLabel.textContent = '';
        }
    }, { passive: true });

    function renderCursor() {
        if (isMoving) {
            // Smooth GPU composited tracking — no layout reflow
            cursorX += (mouseX - cursorX) * 0.82;
            cursorY += (mouseY - cursorY) * 0.82;
            cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
        }
        requestAnimationFrame(renderCursor);
    }
    renderCursor();
} else if (cursor) {
    cursor.style.display = 'none';
}

// ─── High-Density Japanese Calligraphy Ink Trail Engine ───
const inkCanvas = document.querySelector('.ink-trail');
if (inkCanvas && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const ctx = inkCanvas.getContext('2d');
    let points = [];
    let splatters = [];
    let lastX = 0, lastY = 0;
    let isInit = false;
    let lastMoveTime = Date.now();

    function resizeCanvas() {
        inkCanvas.width = window.innerWidth;
        inkCanvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    document.addEventListener('mousemove', (e) => {
        const x = e.clientX;
        const y = e.clientY;
        const now = Date.now();
        const timeDelta = now - lastMoveTime;
        lastMoveTime = now;

        if (!isInit) {
            lastX = x;
            lastY = y;
            isInit = true;
            return;
        }

        const dx = x - lastX;
        const dy = y - lastY;
        const dist = Math.hypot(dx, dy);

        // If the mouse paused (e.g. while hovering) or jumped across a gap, start a new stroke segment
        // This permanently eliminates any stray extra lines connecting disconnected mouse positions!
        if (dist > 40 || timeDelta > 90) {
            lastX = x;
            lastY = y;
            return;
        }

        const speed = Math.min(dist, 35);
        const targetWidth = Math.max(2, 11 - (speed * 0.22));

        // High-density interpolation for continuous ink
        const steps = Math.max(1, Math.floor(dist / 2.8));
        for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            const ix = lastX + dx * t;
            const iy = lastY + dy * t;
            points.push({
                x: ix,
                y: iy,
                width: targetWidth,
                age: 0,
                maxAge: 36
            });
        }

        lastX = x;
        lastY = y;
    });

    document.addEventListener('mouseleave', () => {
        isInit = false;
        points = [];
        splatters = [];
    });

    function drawDenseInkTrail() {
        ctx.clearRect(0, 0, inkCanvas.width, inkCanvas.height);
        const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#B4101C';

        // Increment age for ALL points so point 0 never becomes immortal
        for (let i = 0; i < points.length; i++) {
            points[i].age++;
        }

        // Draw connected ink ribbon segments
        if (points.length > 1) {
            for (let i = 1; i < points.length; i++) {
                const p1 = points[i - 1];
                const p2 = points[i];

                // Guard: if distance between consecutive points is too large, do NOT draw a line between them
                const segDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
                if (segDist > 25) continue;

                const progress = p2.age / p2.maxAge;
                if (progress >= 1) continue;

                const alpha = (1 - progress) * 0.65;
                const width = Math.max(0.6, p2.width * (1 - progress * 0.6));

                // Soft bleed
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.strokeStyle = hexToRgba(accent, alpha * 0.25);
                ctx.lineWidth = width * 1.8;
                ctx.lineCap = 'round';
                ctx.stroke();

                // Core stroke
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.strokeStyle = hexToRgba(accent, alpha);
                ctx.lineWidth = width;
                ctx.lineCap = 'round';
                ctx.stroke();
            }
        }

        // Filter out expired points
        points = points.filter(p => p.age < p.maxAge);
        requestAnimationFrame(drawDenseInkTrail);
    }
    drawDenseInkTrail();
}

// ─── Hero Canvas: Anime Atmospheric Floating Embers & Petals ───
const heroCanvas = document.querySelector('.hero__canvas');
if (heroCanvas) {
    const hctx = heroCanvas.getContext('2d');
    let particles = [];
    const count = 32;

    function resizeHero() {
        const heroSection = document.querySelector('.hero');
        if (heroSection) {
            heroCanvas.width = heroSection.offsetWidth;
            heroCanvas.height = heroSection.offsetHeight;
        }
    }
    resizeHero();
    window.addEventListener('resize', resizeHero);

    class AnimeParticle {
        constructor() {
            this.reset(true);
        }
        reset(randomY = false) {
            this.x = Math.random() * (heroCanvas.width || window.innerWidth);
            this.y = randomY ? Math.random() * (heroCanvas.height || window.innerHeight) : (heroCanvas.height || window.innerHeight) + 10;
            this.size = Math.random() * 2.8 + 1.2;
            this.vx = (Math.random() - 0.25) * 0.65;
            this.vy = -(Math.random() * 0.75 + 0.35);
            this.alpha = Math.random() * 0.5 + 0.2;
            this.rotation = Math.random() * Math.PI * 2;
            this.vrot = (Math.random() - 0.5) * 0.03;
            this.type = Math.random() > 0.6 ? 'petal' : 'ember';
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.rotation += this.vrot;
            if (this.y < -15 || this.x < -15 || this.x > heroCanvas.width + 15) {
                this.reset();
            }
        }
        draw() {
            const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#B4101C';
            hctx.save();
            hctx.translate(this.x, this.y);
            hctx.rotate(this.rotation);
            hctx.fillStyle = hexToRgba(accent, this.alpha);

            if (this.type === 'petal') {
                hctx.beginPath();
                hctx.ellipse(0, 0, this.size * 1.8, this.size * 0.8, 0, 0, Math.PI * 2);
                hctx.fill();
            } else {
                hctx.beginPath();
                hctx.arc(0, 0, this.size, 0, Math.PI * 2);
                hctx.fill();
            }
            hctx.restore();
        }
    }

    for (let i = 0; i < count; i++) {
        particles.push(new AnimeParticle());
    }

    function animateHeroParticles() {
        hctx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animateHeroParticles);
    }
    animateHeroParticles();
}

// ─── Scroll Progress Rail ───
const railBar = document.querySelector('.rail__bar');
const railChapter = document.querySelector('.rail__chapter');

function updateRail() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = Math.min(scrollTop / docHeight * 100, 100);
    
    if (railBar) railBar.style.height = progress + '%';

    // Determine current chapter
    const chapters = document.querySelectorAll('.chapter, .hero');
    let currentChapter = '';
    chapters.forEach(ch => {
        const rect = ch.getBoundingClientRect();
        if (rect.top < window.innerHeight / 2) {
            currentChapter = ch.id || '';
        }
    });
    if (railChapter) railChapter.textContent = currentChapter;
}
window.addEventListener('scroll', updateRail, { passive: true });
updateRail();

// ─── Scroll Reveal ───
const revealElements = document.querySelectorAll('[data-reveal]');
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

revealElements.forEach(el => revealObserver.observe(el));

// ─── Active Nav Link ───
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.navlink');

window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
        const top = section.offsetTop;
        if (scrollY >= top - 200) {
            current = section.getAttribute('id');
        }
    });
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').includes(current)) {
            link.classList.add('active');
        }
    });
}, { passive: true });

// ─── Smooth Scroll ───
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const headerOffset = 80;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
            window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
        }
        // Close mobile menu if open
        const menu = document.querySelector('.menu');
        if (menu && menu.open) menu.close();
    });
});

// ─── Mobile Menu ───
const menuBtn = document.querySelector('.menu-btn');
const menuDialog = document.querySelector('.menu');
const menuClose = document.querySelector('.menu__close');

if (menuBtn && menuDialog) {
    menuBtn.addEventListener('click', () => {
        menuDialog.showModal();
        menuBtn.setAttribute('aria-expanded', 'true');
    });
    menuClose.addEventListener('click', () => {
        menuDialog.close();
        menuBtn.setAttribute('aria-expanded', 'false');
    });
    // Close on link click
    menuDialog.querySelectorAll('.menu__link').forEach(link => {
        link.addEventListener('click', () => {
            menuDialog.close();
            menuBtn.setAttribute('aria-expanded', 'false');
        });
    });
}

// ─── Theme Switcher ───
const themeDots = document.querySelectorAll('.theme-dot');
const root = document.documentElement;

function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    localStorage.setItem('ak-theme', theme);
    themeDots.forEach(dot => {
        dot.setAttribute('aria-pressed', dot.dataset.theme === theme ? 'true' : 'false');
    });
}

// Load saved theme
const savedTheme = localStorage.getItem('ak-theme');
if (savedTheme) setTheme(savedTheme);

themeDots.forEach(dot => {
    dot.addEventListener('click', () => setTheme(dot.dataset.theme));
});

// ─── Stack Layers: Open When Scrolling Down, Close When Scrolling Up ───
const layers = document.querySelectorAll('.layer');

function updateLayersOnScroll() {
    const windowHeight = window.innerHeight;
    // Trigger threshold: 72% down the viewport (opens when scrolling down into view)
    const triggerThreshold = windowHeight * 0.72;

    layers.forEach((layer) => {
        const rect = layer.getBoundingClientRect();

        // When scrolling down and the layer enters the active viewport zone: OPEN
        // When scrolling up and the layer moves below the trigger zone: CLOSE
        if (rect.top <= triggerThreshold) {
            layer.classList.add('open');
        } else {
            layer.classList.remove('open');
        }
    });
}

window.addEventListener('scroll', updateLayersOnScroll, { passive: true });
updateLayersOnScroll();

layers.forEach(layer => {
    // Also automatically open on cursor hover
    layer.addEventListener('mouseenter', () => {
        layer.classList.add('open');
    });

    // Support manual click / tap toggle
    const strip = layer.querySelector('.layer__strip');
    if (strip) {
        strip.addEventListener('click', (e) => {
            e.stopPropagation();
            layer.classList.toggle('open');
        });
    }
});

// ─── Nav Background Switch (dark on ink sections) ───
const topbar = document.querySelector('.topbar');
function updateNavBg() {
    const inkSections = document.querySelectorAll('.on-ink');
    let onDark = false;
    inkSections.forEach(sec => {
        const rect = sec.getBoundingClientRect();
        if (rect.top < 64 && rect.bottom > 64) {
            onDark = true;
        }
    });
    document.body.classList.toggle('nav-dark', onDark);
}
window.addEventListener('scroll', updateNavBg, { passive: true });
updateNavBg();

// ─── Magnetic Buttons ───
document.querySelectorAll('[data-magnetic="true"]').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    });
    btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
    });
});

// ─── One-Click Copy Email (Recruiter Convenience) ───
document.querySelectorAll('[data-copy-email]').forEach(btn => {
    btn.addEventListener('click', async () => {
        const email = btn.getAttribute('data-copy-email');
        const originalText = btn.textContent;
        try {
            await navigator.clipboard.writeText(email);
            btn.textContent = 'Copied ✓';
        } catch {
            btn.textContent = email;
        }
        setTimeout(() => {
            btn.textContent = originalText;
        }, 2000);
    });
});

// ─── 3D Flip Certificate Cards (Tap / Click support) ───
document.querySelectorAll('.ticket--flip').forEach(card => {
    card.addEventListener('click', (e) => {
        if (e.target.closest('.ticket__open-pdf')) return;
        card.classList.toggle('is-flipped');
    });
});

// ─── Accurate Anchor Scrolling (accounts for expanding stack layers) ───
function scrollToHashTarget(hash, smooth = true) {
    if (!hash || hash === '#') return;
    const target = document.querySelector(hash);
    if (!target) return;

    const layersContainer = document.querySelector('.layers');
    if (layersContainer) layersContainer.classList.add('layers--instant');

    // Pre-open any stack layers above the target so page height is accurate before scrolling
    const targetDocTop = target.getBoundingClientRect().top + window.scrollY;
    layers.forEach(layer => {
        const layerDocTop = layer.getBoundingClientRect().top + window.scrollY;
        if (layerDocTop < targetDocTop) {
            layer.classList.add('open');
        }
    });

    // Force synchronous reflow so expanded layer heights are immediately reflected
    void target.offsetHeight;
    const finalTop = target.getBoundingClientRect().top + window.scrollY - 72;

    if (layersContainer) {
        requestAnimationFrame(() => layersContainer.classList.remove('layers--instant'));
    }

    window.scrollTo({
        top: Math.max(0, finalTop),
        behavior: smooth ? 'smooth' : 'auto'
    });
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
        const hash = link.getAttribute('href');
        if (!hash || hash === '#' || !document.querySelector(hash)) return;
        e.preventDefault();
        history.pushState(null, '', hash);
        scrollToHashTarget(hash, true);
    });
});

if (window.location.hash) {
    window.addEventListener('load', () => {
        scrollToHashTarget(window.location.hash, false);
    });
}
