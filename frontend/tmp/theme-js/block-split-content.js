/**
 * Split Content Block - Gallery Slider
 */
(function() {
    'use strict';

    function initSplitGalleries() {
        document.querySelectorAll('.block-split-content').forEach(function(block) {
            var gallery = block.querySelector('[data-gallery]');
            if (!gallery || gallery._splitGalleryInit) return;
            gallery._splitGalleryInit = true;

            var slides = gallery.querySelectorAll('.split-gallery__slide');
            var dots = gallery.querySelectorAll('.split-gallery__dot');
            var prevBtn = gallery.querySelector('[data-prev]');
            var nextBtn = gallery.querySelector('[data-next]');
            var panels = block.querySelectorAll('.split-content-panel');
            var current = 0;
            var total = slides.length;

            if (total <= 1) return;

            function goTo(index) {
                if (index < 0) index = total - 1;
                if (index >= total) index = 0;

                var oldSlide = slides[current];
                var newSlide = slides[index];

                var oldVideo = oldSlide.querySelector('video');
                if (oldVideo) {
                    oldVideo.pause();
                    oldVideo.removeAttribute('autoplay');
                }

                oldSlide.classList.remove('is-active');
                dots[current].classList.remove('is-active');
                if (panels[current]) panels[current].classList.remove('is-active');

                current = index;

                newSlide.classList.add('is-active');
                dots[current].classList.add('is-active');
                if (panels[current]) panels[current].classList.add('is-active');

                var newVideo = newSlide.querySelector('video');
                if (newVideo) {
                    newVideo.setAttribute('autoplay', '');
                    newVideo.play().catch(function() {});
                }
            }

            dots.forEach(function(dot) {
                dot.addEventListener('click', function() {
                    goTo(parseInt(this.dataset.index, 10));
                });
            });

            if (prevBtn) prevBtn.addEventListener('click', function() { goTo(current - 1); });
            if (nextBtn) nextBtn.addEventListener('click', function() { goTo(current + 1); });

            var startX = 0;
            var threshold = 50;

            gallery.addEventListener('touchstart', function(e) {
                startX = e.touches[0].clientX;
            }, { passive: true });

            gallery.addEventListener('touchend', function(e) {
                var diff = startX - e.changedTouches[0].clientX;
                if (Math.abs(diff) > threshold) {
                    goTo(diff > 0 ? current + 1 : current - 1);
                }
            }, { passive: true });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSplitGalleries);
    } else {
        initSplitGalleries();
    }

    document.addEventListener('paisana:reinit', initSplitGalleries);
})();
