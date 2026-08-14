/**
 * Swup page transitions
 *
 * First load:  preloader plays its full sequence, then Swup is initialized.
 * Subsequent:  CSS fade via @swup/fade-theme, then animations reinit.
 *
 * Reinit strategy:
 *   - Head Plugin merges new <head> styles so block CSS is always available.
 *   - "paisana:reinit" event tells block scripts to re-run their init
 *     functions for the freshly swapped DOM inside #main.
 *   - animations.js exposes window.paisanaReinitAnimations() to kill
 *     ScrollTriggers scoped to #main and rebuild them.
 *
 * @package Paisana
 */
(function () {
    'use strict';

    if (typeof Swup === 'undefined') return;

    function initSwup() {
        var plugins = [];

        if (typeof SwupHeadPlugin !== 'undefined') {
            plugins.push(new SwupHeadPlugin({ persistAssets: true }));
        }

        var swup = new Swup({
            containers: ['#main'],
            animateHistoryBrowsing: true,
            plugins: plugins,
        });

        /* ── Close header menu before navigating ─────── */
        swup.hooks.on('visit:start', function () {
            var header = document.querySelector('.block-header');
            if (header && header.classList.contains('is-menu-open')) {
                var menu = header.querySelector('.block-header__menu');
                var toggle = header.querySelector('.block-header__toggle');

                header.classList.remove('is-menu-open');
                if (menu) {
                    menu.classList.remove('is-open');
                    menu.setAttribute('aria-hidden', 'true');
                }
                if (toggle) toggle.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
                if (typeof window.startLenis === 'function') window.startLenis();
            }
            if (document.activeElement) document.activeElement.blur();
        });

        /* ── Kill GSAP tweens on old content before it is removed ── */
        swup.hooks.on('animation:out:start', function () {
            var main = document.getElementById('main');
            if (main && typeof gsap !== 'undefined') {
                gsap.killTweensOf(main.querySelectorAll('*'));
            }
        });

        /* ── New content is in the DOM (still invisible behind fade) */
        swup.hooks.on('content:replace', function () {
            window.scrollTo(0, 0);
            if (window.lenis) {
                try {
                    window.lenis.scrollTo(0, { immediate: true });
                } catch (e) {}
            }

            /* Tell block scripts to reinit for new DOM immediately */
            document.dispatchEvent(new CustomEvent('paisana:reinit'));

            /* Defer scroll-triggered animations so scroll reset is applied */
            requestAnimationFrame(function () {
                if (typeof window.paisanaReinitAnimations === 'function') {
                    window.paisanaReinitAnimations();
                }
                if (typeof ScrollTrigger !== 'undefined') {
                    ScrollTrigger.refresh();
                }
            });
        });

        /* ── Wait for images before fading in new page ── */
        swup.hooks.before('animation:in:start', function () {
            var IMAGE_TIMEOUT = 3000;
            var main = document.getElementById('main');
            if (!main) return Promise.resolve();

            var images = main.querySelectorAll('img');
            if (!images.length) return Promise.resolve();

            if (typeof window.stopLenis === 'function') window.stopLenis();

            var promises = Array.from(images).map(function (img) {
                if (img.complete && img.naturalWidth > 0) return Promise.resolve();
                return new Promise(function (resolve) {
                    img.addEventListener('load', resolve, { once: true });
                    img.addEventListener('error', resolve, { once: true });
                });
            });

            return Promise.race([
                Promise.all(promises),
                new Promise(function (resolve) { setTimeout(resolve, IMAGE_TIMEOUT); })
            ]).then(function () {
                if (typeof window.startLenis === 'function') window.startLenis();
            });
        });

        /* ── Fade-in complete, page fully visible ────── */
        swup.hooks.on('visit:end', function () {
            if (typeof ScrollTrigger !== 'undefined') {
                ScrollTrigger.refresh();
            }
            if (window.lenis && typeof window.lenis.resize === 'function') {
                try { window.lenis.resize(); } catch (e) {}
            }
            try {
                window.dispatchEvent(new Event('resize'));
            } catch (e) {}
        });
    }

    /* ── Bootstrap: wait for preloader on first load ── */
    var preloaderEl = document.getElementById('preloader');

    if (preloaderEl) {
        document.addEventListener('preloaderComplete', function () {
            initSwup();
        }, { once: true });
    } else {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initSwup);
        } else {
            initSwup();
        }
    }
})();
