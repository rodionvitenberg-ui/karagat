/**
 * Preloader – Split-tagline + logo mask reveal
 *
 * ENTRANCE  (plays immediately while resources load)
 *   1. Phrase halves split apart (x translation)
 *   2. Logo wrapper width opens from 0 → auto
 *   3. Logo text slides down into view (mask reveal)
 *
 * EXIT  (plays once entrance is done AND window.load has fired)
 *   1. Logo + phrases slide down out of their masks
 *   2. preloaderComplete fires (hero / header can start animating behind the layer)
 *   3. Cream overlay clip-paths from top → shrinks down and disappears
 *   4. Cleanup: remove DOM, restart Lenis, refresh ScrollTrigger
 *
 * @package Paisana
 */
(function () {
    'use strict';

    /* ── Skip in WP editor ─────────────────────────────── */
    if (
        document.body.classList.contains('wp-admin') ||
        document.querySelector('.block-editor')
    ) {
        var el = document.getElementById('preloader');
        if (el) el.remove();
        document.body.classList.remove('is-loading');
        return;
    }

    /* ── Config ─────────────────────────────────────────── */
    var EXIT_HOLD = 500;   // ms to hold full state before playing exit
    var FAILSAFE  = 8000;  // ms absolute max before force-exit

    /* ── Init ───────────────────────────────────────────── */
    function init() {
        var preloader = document.getElementById('preloader');
        if (!preloader) return;

        var hasGsap = typeof gsap !== 'undefined';

        /* No GSAP fallback */
        if (!hasGsap) {
            window.addEventListener('load', function () {
                preloader.style.display = 'none';
                document.body.classList.remove('is-loading');
                if (typeof window.startLenis === 'function') window.startLenis();
                document.dispatchEvent(new CustomEvent('preloaderComplete'));
            });
            return;
        }

        /* ── Elements ───────────────────────────────────── */
        var phraseLeftWrap   = preloader.querySelector('.preloader__phrase--left');
        var phraseRightWrap  = preloader.querySelector('.preloader__phrase--right');
        var phraseLeftInner  = phraseLeftWrap.querySelector('.preloader__phrase-inner');
        var phraseRightInner = phraseRightWrap.querySelector('.preloader__phrase-inner');
        var logoWrap         = preloader.querySelector('.preloader__logo');
        var logoInner        = preloader.querySelector('.preloader__logo-inner');

        /* ── State ──────────────────────────────────────── */
        var isLoaded      = false;
        var entranceDone  = false;
        var exitStarted   = false;

        /* Lock scroll */
        document.body.classList.add('is-loading');
        if (typeof window.stopLenis === 'function') window.stopLenis();

        /* ── Initial GSAP states ────────────────────────── */
        gsap.set(logoWrap, { width: 4 });
        gsap.set(logoInner, { yPercent: -120 });

        /* ══════════════════════════════════════════════════
           ENTRANCE TIMELINE
           ══════════════════════════════════════════════════ */
        var entrance = gsap.timeline({
            delay: 0.3,
            defaults: { ease: 'power3.inOut' },
            onComplete: function () {
                entranceDone = true;
                tryExit();
            }
        });

        /* 1 – Phrases split apart */
        entrance.to(phraseLeftWrap, { x: -20, duration: 1.1 }, 0);
        entrance.to(phraseRightWrap, { x: 20, duration: 1.1 }, 0);

        /* 2 – Logo wrapper opens */
        entrance.to(logoWrap, { width: 'auto', duration: 1.1 }, 0.06);

        /* 3 – Logo slides down into view (mask reveal) */
        entrance.to(logoInner, {
            yPercent: 0,
            duration: 0.95,
            ease: 'power3.out',
            delay: 0.6
        }, 0.4);

        /* ══════════════════════════════════════════════════
           EXIT TIMELINE  (called once entrance + load are both done)
           ══════════════════════════════════════════════════ */
        function playExit() {
            if (exitStarted) return;
            exitStarted = true;

            var exit = gsap.timeline({
                defaults: { ease: 'power3.inOut' },
                onComplete: function () {
                    preloader.remove();
                    if (typeof ScrollTrigger !== 'undefined') {
                        ScrollTrigger.refresh();
                    }
                }
            });

            /* 1 – All inner texts slide DOWN out of their masks */
            exit.to(logoInner, {
                yPercent: 120,
                duration: 0.55,
                ease: 'power3.in'
            }, 0);

            exit.to(phraseLeftInner, {
                yPercent: 120,
                duration: 0.5,
                ease: 'power3.in'
            }, 0.04);

            exit.to(phraseRightInner, {
                yPercent: 120,
                duration: 0.5,
                ease: 'power3.in'
            }, 0.04);

            /* 2 – Unlock scroll + fire event (hero/header start behind the layer) */
            exit.add(function () {
                document.body.classList.remove('is-loading');
                if (typeof window.startLenis === 'function') window.startLenis();
                document.dispatchEvent(new CustomEvent('preloaderComplete'));
            }, 0.3);

            /* 3 – Cream layer shrinks from top (clipPath) */
            exit.to(preloader, {
                clipPath: 'inset(100% 0% 0% 0%)',
                duration: 0.9,
                ease: 'power3.inOut'
            }, 0.4);
        }

        /* ══════════════════════════════════════════════════
           LOADING DETECTION
           ══════════════════════════════════════════════════ */
        window.addEventListener('load', function () {
            isLoaded = true;
            tryExit();
        });

        function tryExit() {
            if (exitStarted) return;
            if (!entranceDone || !isLoaded) return;

            /* Brief hold so the full state is appreciated */
            gsap.delayedCall(EXIT_HOLD / 1000, playExit);
        }

        /* Failsafe – always accessible */
        setTimeout(function () {
            if (!exitStarted) {
                isLoaded = true;
                entranceDone = true;
                playExit();
            }
        }, FAILSAFE);
    }

    /* ── Bootstrap ──────────────────────────────────────── */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
