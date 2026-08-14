/**
 * Book Bar Block Scripts
 */

(function() {
    'use strict';

    function initBookBar() {
        const bookBars = document.querySelectorAll('.block-book-bar[data-animate]');
        
        if (!bookBars.length || typeof gsap === 'undefined') {
            return;
        }

        bookBars.forEach(function(bookBar) {
            const container = bookBar.querySelector('.block-book-bar__container');
            const fields = bookBar.querySelectorAll('.block-book-bar__field');
            const submitBtn = bookBar.querySelector('.block-book-bar__submit');

            const tl = gsap.timeline({ delay: 0.5 });

            // Container fade in from bottom
            if (container) {
                tl.from(container, {
                    opacity: 0,
                    y: 30,
                    duration: 0.8,
                    ease: 'power2.out'
                }, 0);
            }

            // Fields stagger
            if (fields.length) {
                tl.from(fields, {
                    opacity: 0,
                    y: 20,
                    duration: 0.6,
                    stagger: 0.1,
                    ease: 'power2.out'
                }, 0.2);
            }

            // Button fade in from top
            if (submitBtn) {
                tl.from(submitBtn, {
                    opacity: 0,
                    y: -10,
                    duration: 0.5,
                    ease: 'power2.out'
                }, 0.4);
            }
        });
    }

    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initBookBar);
    } else {
        initBookBar();
    }

    document.addEventListener('paisana:reinit', initBookBar);
})();
