/**
 * Global Animations
 * 
 * Consistent scroll-triggered animations for all blocks with data-animate
 * Each element animates when IT enters the viewport
 */
(function() {
    'use strict';

    // Skip in editor
    if (document.body.classList.contains('wp-admin') || document.querySelector('.block-editor')) {
        return;
    }

    document.addEventListener('DOMContentLoaded', function() {
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

        // ========================================
        // SPLIT TEXT UTILITY
        // ========================================
        
        function splitIntoWords(element) {
            if (element.dataset.split) return element.querySelectorAll('.word-inner');
            element.dataset.split = 'true';
            
            const text = element.textContent.trim();
            const words = text.split(/\s+/);
            element.innerHTML = words.map(word => 
                '<span class="word"><span class="word-inner">' + word + '</span></span>'
            ).join(' ');
            return element.querySelectorAll('.word-inner');
        }

        // ========================================
        // SETUP SCROLL ANIMATIONS
        // Accepts an optional scope element.
        // First load: scope = document (full page).
        // Swup reinit: scope = #main (only new content).
        // ========================================

        function setupScrollAnimations(scope) {

        var root = scope || document;

        root.querySelectorAll('[data-animate]').forEach(function(block) {
            
            // Skip lightbox and header
            if (block.classList.contains('block-gallery__lightbox') || 
                block.classList.contains('block-header') ||
                block.closest('.block-gallery__lightbox')) return;

            // TITLES (h1, h2, h3) - Split text, words slide up
            block.querySelectorAll('h1, h2, h3').forEach(function(title) {
                if (title.closest('a') || title.dataset.animated) return;
                title.dataset.animated = 'true';

                const words = splitIntoWords(title);
                gsap.set(words, { yPercent: 110 });
                
                ScrollTrigger.create({
                    trigger: title,
                    start: 'top 92%',
                    once: true,
                    onEnter: function() {
                        gsap.to(words, {
                            yPercent: 0,
                            duration: 1,
                            ease: 'power3.out',
                            stagger: 0.04
                        });
                    }
                });
            });

            // PARALLAX BACKGROUNDS - fixed-background effect
            var parallaxMap = {
                'block-full-image':  '.block-full-image__image',
                'block-text-image':  '.block-card-content__video, .block-card-content__figure',
                'block-hero':        '.block-hero__bg-media',
                'block-card-content':'.block-card-content__video, .block-card-content__image',
                'block-image-cta':   '.media__item',
                'block-hero-simple': '.block-hero-simple__background'
            };

            var parallaxSelector = null;
            for (var cls in parallaxMap) {
                if (block.classList.contains(cls)) {
                    parallaxSelector = parallaxMap[cls];
                    break;
                }
            }

            if (parallaxSelector) {
                block.querySelectorAll(parallaxSelector).forEach(function(target) {
                    if (target.dataset.animated) return;
                    target.dataset.animated = 'true';

                    gsap.set(target, { scale: 1.15 });

                    gsap.fromTo(target,
                        { yPercent: -8 },
                        {
                            yPercent: 8,
                            ease: 'none',
                            scrollTrigger: {
                                trigger: block,
                                start: 'top bottom',
                                end: 'bottom top',
                                scrub: true
                            }
                        }
                    );
                });
            }

            // IMAGES & VIDEOS - Zoom out effect (skip parallax blocks, footer, header, lightbox)
            block.querySelectorAll('img, video').forEach(function(media) {
                if (media.closest('.block-gallery__lightbox') ||
                    media.closest('.block-header') ||
                    media.closest('.block-footer') ||
                    media.closest('.block-full-image') ||
                    media.closest('.block-text-image') ||
                    media.closest('.block-hero') ||
                    media.closest('.block-card-content') ||
                    media.closest('.block-image-cta') ||
                    media.closest('.block-hero-simple') ||
                    media.width < 100 ||
                    media.dataset.animated) return;
                media.dataset.animated = 'true';

                const parent = media.parentElement;
                if (parent) parent.style.overflow = 'hidden';

                gsap.set(media, { scale: 1.05 });
                
                ScrollTrigger.create({
                    trigger: media,
                    start: 'top 95%',
                    once: true,
                    onEnter: function() {
                        gsap.to(media, {
                            scale: 1,
                            duration: 1.4,
                            ease: 'power2.out'
                        });
                    }
                });
            });

        });

        } // end setupScrollAnimations

        // ========================================
        // SWUP REINIT
        // Only kills ScrollTriggers whose trigger
        // lives inside #main, then re-setups for
        // the fresh DOM. Footer / header triggers
        // are left intact.
        // ========================================

        window.paisanaReinitAnimations = function () {
            var main = document.getElementById('main');
            if (!main) return;

            if (typeof ScrollTrigger !== 'undefined') {
                ScrollTrigger.getAll().forEach(function (st) {
                    if (st.trigger && main.contains(st.trigger)) {
                        st.kill();
                    }
                });
            }

            setupScrollAnimations(main);
        };

        // ========================================
        // PRELOADER COORDINATION
        // Wait for preloader exit so user sees
        // the hero / first-fold animations play.
        // ========================================

        var preloaderEl = document.getElementById('preloader');

        if (preloaderEl) {
            document.addEventListener('preloaderComplete', function () {
                requestAnimationFrame(function () { setupScrollAnimations(); });
            }, { once: true });
        } else {
            setupScrollAnimations();
        }

    });

})();
