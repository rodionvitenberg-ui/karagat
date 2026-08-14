/**
 * Slider Block - Swiper functionality only
 * Animations handled by global animations.js
 */
(function() {
    'use strict';

    function initSlider() {
        document.querySelectorAll('.block-slider').forEach(function(block) {
            if (block._paisanaSliderInit) return;
            block._paisanaSliderInit = true;

            try {
                const swiperEl = block.querySelector('.block-slider__swiper');
                const prevBtn = block.querySelector('.block-slider__nav-prev');
                const nextBtn = block.querySelector('.block-slider__nav-next');
                const progressBar = block.querySelector('.block-slider__progress-bar');
                
                if (!swiperEl || typeof Swiper === 'undefined') return;

                const totalSlides = swiperEl.querySelectorAll('.swiper-slide').length;

                function updateProgress(swiper) {
                    if (!progressBar) return;
                    const maxIndex = Math.max(0, totalSlides - Math.floor(swiper.params.slidesPerView === 'auto' ? 3 : swiper.params.slidesPerView));
                    progressBar.style.width = (maxIndex > 0 ? (swiper.activeIndex / maxIndex) * 100 : 100) + '%';
                }

                if (swiperEl.swiper) swiperEl.swiper.destroy(true, true);

                const swiper = new Swiper(swiperEl, {
                    observer: true,
                    observeParents: true,
                    slidesPerView: 1,
                    spaceBetween: 16,
                    grabCursor: true,
                    breakpoints: {
                        768: {
                            slidesPerView: 2
                        },
                        1024: {
                            slidesPerView: 3
                        }
                    },
                    on: {
                        init: function() { updateProgress(this); },
                        slideChange: function() { updateProgress(this); },
                        progress: function() { updateProgress(this); }
                    }
                });

                if (prevBtn) prevBtn.addEventListener('click', function() { swiper.slidePrev(); });
                if (nextBtn) nextBtn.addEventListener('click', function() { swiper.slideNext(); });
            } catch (e) {
                console.warn('Slider init error:', e);
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSlider);
    } else {
        initSlider();
    }

    document.addEventListener('paisana:reinit', initSlider);
})();
