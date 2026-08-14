/**
 * Gallery Block - Filters, View More & Lightbox
 * Animations handled by global animations.js
 */
(function() {
    'use strict';

    var VISIBLE_LIMIT = 9;

    function initGallery() {
        document.querySelectorAll('.block-gallery').forEach(function(block) {
            if (block._paisanaGalleryInit) return;
            block._paisanaGalleryInit = true;

            try {
                initFilterAndViewMore(block);
                initLightbox(block);
            } catch (e) {
                console.warn('Gallery init error:', e);
            }
        });
    }

    function initFilterAndViewMore(block) {
        var filterBtns = block.querySelectorAll('.block-gallery__filter-btn');
        var items = Array.from(block.querySelectorAll('.block-gallery__item'));
        var viewMoreBtn = block.querySelector('.block-gallery__view-more');
        var footer = block.querySelector('.block-gallery__footer');

        var activeBtn = block.querySelector('.block-gallery__filter-btn.is-active');
        var currentFilter = activeBtn ? activeBtn.dataset.filter : 'all';
        var expanded = false;
        var isFirstRender = true;
        var animating = false;

        var EXIT_DURATION = 300;
        var STAGGER_DELAY = 40;

        function getFilteredItems() {
            if (currentFilter === 'all') return items;
            return items.filter(function(item) {
                return item.dataset.category === currentFilter;
            });
        }

        function updateFooter(filtered) {
            if (footer) {
                footer.style.display = filtered.length > VISIBLE_LIMIT ? '' : 'none';
            }
            if (viewMoreBtn) {
                viewMoreBtn.querySelector('span').textContent = expanded ? 'View Less' : 'View More';
            }
        }

        function shouldBeVisible(item, filtered) {
            var matchesFilter = currentFilter === 'all' || item.dataset.category === currentFilter;
            var withinLimit = expanded || filtered.indexOf(item) < VISIBLE_LIMIT;
            return matchesFilter && withinLimit;
        }

        function render() {
            var filtered = getFilteredItems();

            if (isFirstRender) {
                items.forEach(function(item) {
                    item.classList.toggle('is-hidden', !shouldBeVisible(item, filtered));
                });
                updateFooter(filtered);
                isFirstRender = false;
                return;
            }

            if (animating) return;
            animating = true;

            var toHide = [];
            var toShow = [];

            items.forEach(function(item) {
                var visible = shouldBeVisible(item, filtered);
                var isCurrentlyVisible = !item.classList.contains('is-hidden') &&
                                         !item.classList.contains('is-animating-out');

                if (visible && !isCurrentlyVisible) {
                    toShow.push(item);
                } else if (!visible && isCurrentlyVisible) {
                    toHide.push(item);
                }
            });

            toHide.forEach(function(item) {
                item.classList.add('is-animating-out');
            });

            var exitWait = toHide.length > 0 ? EXIT_DURATION : 0;

            setTimeout(function() {
                toHide.forEach(function(item) {
                    item.classList.add('is-hidden');
                    item.classList.remove('is-animating-out');
                });

                toShow.forEach(function(item) {
                    item.classList.remove('is-hidden');
                    item.classList.add('is-animating-in');
                });

                updateFooter(filtered);

                requestAnimationFrame(function() {
                    requestAnimationFrame(function() {
                        toShow.forEach(function(item, index) {
                            item.style.transitionDelay = (index * STAGGER_DELAY) + 'ms';
                            item.classList.remove('is-animating-in');
                        });

                        var cleanupDelay = toShow.length * STAGGER_DELAY + 400;
                        setTimeout(function() {
                            toShow.forEach(function(item) {
                                item.style.transitionDelay = '';
                            });
                            animating = false;
                        }, cleanupDelay);

                        if (toShow.length === 0) {
                            animating = false;
                        }
                    });
                });
            }, exitWait);
        }

        filterBtns.forEach(function(btn) {
            btn.addEventListener('click', function() {
                currentFilter = this.dataset.filter;
                expanded = false;
                filterBtns.forEach(function(b) { b.classList.remove('is-active'); });
                this.classList.add('is-active');
                render();
            });
        });

        if (viewMoreBtn) {
            viewMoreBtn.addEventListener('click', function() {
                expanded = !expanded;
                render();
            });
        }

        render();
    }

    function initLightbox(block) {
    const lightbox = block.querySelector('.block-gallery__lightbox');
    if (!lightbox) return;

    const overlay = block.querySelector('.block-gallery__lightbox-overlay');
    const closeBtn = block.querySelector('.block-gallery__lightbox-close');
    const prevBtn = block.querySelector('.block-gallery__lightbox-prev');
    const nextBtn = block.querySelector('.block-gallery__lightbox-next');
    const mainImage = block.querySelector('.block-gallery__lightbox-image');
    const thumbsTrack = block.querySelector('.block-gallery__lightbox-thumbs-track');
    const currentEl = block.querySelector('.block-gallery__lightbox-current');
    const totalEl = block.querySelector('.block-gallery__lightbox-total');
    const progressBar = block.querySelector('.block-gallery__lightbox-progress-bar');

    if (!overlay || !closeBtn || !prevBtn || !nextBtn || !mainImage || !thumbsTrack || !currentEl || !totalEl || !progressBar) {
        return;
    }

    let currentIndex = 0;
    let images = [];

    function buildImagesArray() {
        images = [];
        block.querySelectorAll('.block-gallery__item:not(.is-hidden)').forEach(function(item) {
            const img = item.querySelector('.block-gallery__image');
            if (!img) return;

            images.push({
                src: img.dataset.full || img.src,
                thumb: img.src,
                alt: img.alt || ''
            });
        });
    }

    function updateThumbnails() {
        thumbsTrack.innerHTML = '';

        images.forEach(function(img, index) {
            const thumb = document.createElement('div');
            thumb.className = 'block-gallery__lightbox-thumb' + (index === currentIndex ? ' is-active' : '');
            thumb.innerHTML = '<img src="' + img.thumb + '" alt="' + img.alt + '">';

            thumb.addEventListener('click', function() {
                goToImage(index);
            });

            thumbsTrack.appendChild(thumb);
        });
    }

    function scrollActiveThumbIntoView() {
        const thumbs = thumbsTrack.querySelectorAll('.block-gallery__lightbox-thumb');
        const active = thumbs[currentIndex];
        if (!active) return;

        const isHorizontal = window.matchMedia('(max-width: 1024px)').matches;

        if (isHorizontal) {
            const cLeft = thumbsTrack.scrollLeft;
            const cRight = cLeft + thumbsTrack.clientWidth;

            const tLeft = active.offsetLeft;
            const tRight = tLeft + active.offsetWidth;

            if (tLeft < cLeft) {
                thumbsTrack.scrollTo({ left: tLeft - 12, behavior: 'smooth' });
            } else if (tRight > cRight) {
                thumbsTrack.scrollTo({ left: tRight - thumbsTrack.clientWidth + 12, behavior: 'smooth' });
            }
        } else {
            const cTop = thumbsTrack.scrollTop;
            const cBottom = cTop + thumbsTrack.clientHeight;

            const tTop = active.offsetTop;
            const tBottom = tTop + active.offsetHeight;

            if (tTop < cTop) {
                thumbsTrack.scrollTo({ top: tTop - 12, behavior: 'smooth' });
            } else if (tBottom > cBottom) {
                thumbsTrack.scrollTo({ top: tBottom - thumbsTrack.clientHeight + 12, behavior: 'smooth' });
            }
        }
    }

    function updateDisplay() {
        if (!images.length) return;

        mainImage.src = images[currentIndex].src;
        mainImage.alt = images[currentIndex].alt;

        currentEl.textContent = String(currentIndex + 1).padStart(2, '0');
        totalEl.textContent = String(images.length).padStart(2, '0');
        progressBar.style.width = ((currentIndex + 1) / images.length) * 100 + '%';

        thumbsTrack.querySelectorAll('.block-gallery__lightbox-thumb').forEach(function(t, i) {
            t.classList.toggle('is-active', i === currentIndex);
        });

        scrollActiveThumbIntoView();
    }

    function goToImage(index) {
        currentIndex = index < 0 ? images.length - 1 : index >= images.length ? 0 : index;
        updateDisplay();
    }

    function openLightbox(index) {
        buildImagesArray();
        currentIndex = index;

        updateThumbnails();
        updateDisplay();

        lightbox.classList.add('is-open');
        document.body.style.overflow = 'hidden';

        if (window.stopLenis) window.stopLenis();
    }

    function closeLightbox() {
        lightbox.classList.remove('is-open');
        document.body.style.overflow = '';

        if (window.startLenis) window.startLenis();
    }

    // Abrir ao clicar em um item
    block.querySelectorAll('.block-gallery__item').forEach(function(item) {
        item.addEventListener('click', function() {
            const visibleItems = Array.from(block.querySelectorAll('.block-gallery__item:not(.is-hidden)'));
            openLightbox(visibleItems.indexOf(item));
        });
    });

    // Controles
    closeBtn.addEventListener('click', closeLightbox);
    overlay.addEventListener('click', closeLightbox);
    prevBtn.addEventListener('click', function() { goToImage(currentIndex - 1); });
    nextBtn.addEventListener('click', function() { goToImage(currentIndex + 1); });

    // Teclado
    document.addEventListener('keydown', function(e) {
        if (!lightbox.classList.contains('is-open')) return;

        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') goToImage(currentIndex - 1);
        if (e.key === 'ArrowRight') goToImage(currentIndex + 1);
    });
}


    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initGallery);
    } else {
        initGallery();
    }

    document.addEventListener('paisana:reinit', initGallery);
})();
