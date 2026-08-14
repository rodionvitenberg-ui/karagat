/**
 * Global: Lenis Smooth Scroll + GSAP ScrollTrigger
 */
(function() {
    'use strict';

    // Skip in WordPress editor
    if (document.body.classList.contains('wp-admin') || document.querySelector('.block-editor')) {
        return;
    }

    // Wait for DOM
    document.addEventListener('DOMContentLoaded', function() {
        
        // Check dependencies
        if (typeof Lenis === 'undefined' || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
            console.warn('Missing dependencies: Lenis, GSAP, or ScrollTrigger');
            return;
        }

        // Register ScrollTrigger once globally
        gsap.registerPlugin(ScrollTrigger);

        // Create Lenis instance
        const lenis = new Lenis({
            lerp: 0.075,
            duration: 1.4
        });

        // Connect Lenis to ScrollTrigger
        lenis.on('scroll', ScrollTrigger.update);

        // Animation loop
        gsap.ticker.add(function(time) {
            lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);

        // Expose for modals/menus
        window.lenis = lenis;
        window.stopLenis = function() { lenis.stop(); };
        window.startLenis = function() { lenis.start(); };

    });

})();
