/* ================================================================
   DevosUS — interactions
   - Cursor-following glow (desktop only)
   - Intersection Observer reveal animations with staggered delay
   - Live index clock + build number
   - Footer year
   ================================================================ */

(() => {
    'use strict';

    /* ----------- footer year ----------- */
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ----------- pseudo-random build number (stable per load) ----------- */
    const buildEl = document.getElementById('build');
    if (buildEl) {
        const d = new Date();
        const stamp =
            String(d.getFullYear()).slice(-2) +
            String(d.getMonth() + 1).padStart(2, '0') +
            String(d.getDate()).padStart(2, '0');
        buildEl.textContent = stamp;
    }

    /* ----------- live "index" clock in hero meta ----------- */
    const clockEl = document.getElementById('liveClock');
    if (clockEl) {
        const tick = () => {
            const d = new Date();
            const pad = n => String(n).padStart(2, '0');
            clockEl.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
        };
        tick();
        setInterval(tick, 1000);
    }

    /* ----------- Intersection Observer reveal animations ----------- */
    const revealEls = document.querySelectorAll('[data-reveal]');
    revealEls.forEach(el => {
        const delay = el.getAttribute('data-reveal-delay');
        if (delay) el.style.setProperty('--reveal-delay', `${delay}ms`);
    });

    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        revealEls.forEach(el => io.observe(el));
    } else {
        // Fallback: just show everything
        revealEls.forEach(el => el.classList.add('is-visible'));
    }

    /* ----------- Cursor-following glow (desktop + fine pointer only) ----------- */
    const fineCursor = window.matchMedia('(pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const glow = document.querySelector('.cursor-glow');

    if (glow && fineCursor && !reduceMotion) {
        let targetX = window.innerWidth / 2;
        let targetY = window.innerHeight / 2;
        let x = targetX;
        let y = targetY;
        let rafId = null;

        const loop = () => {
            // Lerp for a smooth, heavy trail
            x += (targetX - x) * 0.09;
            y += (targetY - y) * 0.09;
            glow.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
            rafId = requestAnimationFrame(loop);
        };

        window.addEventListener('mousemove', (e) => {
            targetX = e.clientX;
            targetY = e.clientY;
            if (!document.body.classList.contains('has-cursor')) {
                document.body.classList.add('has-cursor');
            }
            if (!rafId) loop();
        }, { passive: true });

        window.addEventListener('mouseleave', () => {
            document.body.classList.remove('has-cursor');
        });
    }

    /* ----------- Feature card parallax tilt on hover (desktop only) ----------- */
    if (fineCursor && !reduceMotion) {
        const cards = document.querySelectorAll('.feature-card');
        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const cx = (e.clientX - rect.left) / rect.width - 0.5;
                const cy = (e.clientY - rect.top) / rect.height - 0.5;
                const rotY = cx * 6;    // max 6deg
                const rotX = -cy * 6;
                card.style.transform =
                    `translateY(-6px) perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });
    }

})();
