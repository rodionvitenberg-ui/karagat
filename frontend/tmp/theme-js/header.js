/**
 * Header script (menu toggle, GSAP animations)
 *
 * @package Paisana
 */

(function() {
    'use strict';

    function initHeader() {
        const header = document.querySelector('.block-header');

        if (!header) {
            return;
        }

        const toggle = header.querySelector('.block-header__toggle');
        const closeBtn = header.querySelector('.block-header__close');
        const menu = header.querySelector('.block-header__menu');
        const navLinks = header.querySelectorAll('.block-header__nav a');
        const social = header.querySelector('.block-header__social');
        const logo = header.querySelector('.block-header__logo');
        const bookBtn = header.querySelector('.block-header__book-btn');

        let isOpen = false;
        let timeline = null;

        if (typeof gsap !== 'undefined') {
            // Entrance animation
            function entranceAnimation() {
                const tl = gsap.timeline({ delay: 0.3 });

                if (logo) {
                    tl.from(logo, { opacity: 0, y: 20, duration: 0.6, ease: 'power2.out' }, 0);
                }

                if (bookBtn) {
                    tl.from(bookBtn, { opacity: 0, y: -10, duration: 0.5, ease: 'power2.out' }, 0.1);
                }

                if (toggle) {
                    tl.from(toggle, { opacity: 0, y: -10, duration: 0.5, ease: 'power2.out' }, 0.15);
                }
            }

            if (header.hasAttribute('data-animate')) {
                // If a preloader is present, wait for it to finish before animating in
                var preloaderEl = document.getElementById('preloader');
                if (preloaderEl) {
                    document.addEventListener('preloaderComplete', entranceAnimation, { once: true });
                } else {
                    entranceAnimation();
                }
            }
        }

        function createTimeline() {
            if (typeof gsap === 'undefined' || !menu) return null;

            const tl = gsap.timeline({ paused: true });

            tl.to(menu, {
                height: 'auto',
                opacity: 1,
                duration: 0.4,
                ease: 'power2.out'
            }, 0);

            tl.fromTo(navLinks,
                { opacity: 0, y: 20 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.4,
                    stagger: 0.05,
                    ease: 'power2.out'
                },
                0.15
            );

            if (social) {
                tl.fromTo(social,
                    { opacity: 0, y: 20 },
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.4,
                        ease: 'power2.out'
                    },
                    0.35
                );
            }

            return tl;
        }

        function openMenu() {
            if (isOpen) return;

            isOpen = true;
            header.classList.add('is-menu-open');
            menu.classList.add('is-open');
            if (toggle) toggle.setAttribute('aria-expanded', 'true');
            menu.setAttribute('aria-hidden', 'false');

            document.body.style.overflow = 'hidden';

            if (typeof window.stopLenis === 'function') {
                window.stopLenis();
            }

            if (typeof gsap !== 'undefined') {
                if (!timeline) {
                    timeline = createTimeline();
                }
                if (timeline) timeline.play();
            }
        }

        function closeMenu() {
            if (!isOpen) return;

            isOpen = false;
            header.classList.remove('is-menu-open');
            if (toggle) toggle.setAttribute('aria-expanded', 'false');
            menu.setAttribute('aria-hidden', 'true');

            document.body.style.overflow = '';

            if (typeof window.startLenis === 'function') {
                window.startLenis();
            }

            if (typeof gsap !== 'undefined' && timeline) {
                timeline.reverse();
                gsap.delayedCall(0.4, function() {
                    if (!isOpen) {
                        menu.classList.remove('is-open');
                    }
                });
            } else {
                menu.classList.remove('is-open');
            }
        }

        function toggleMenu() {
            if (isOpen) {
                closeMenu();
            } else {
                openMenu();
            }
        }

        if (toggle) {
            toggle.addEventListener('click', toggleMenu);
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', closeMenu);
        }

        navLinks.forEach(function(link) {
            link.addEventListener('click', closeMenu);
        });

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && isOpen) {
                closeMenu();
            }
        });

        menu.addEventListener('click', function(e) {
            if (e.target === menu) {
                closeMenu();
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initHeader);
    } else {
        initHeader();
    }
})();
