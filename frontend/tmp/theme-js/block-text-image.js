/**
 * Text + Image Block - GSAP Animations
 * 
 * @package La_Caminera
 */

(function() {
    'use strict';

    class TextImageAnimation {
        constructor(element) {
            this.block = element;
            this.eyebrow = this.block.querySelector('.block-text-image__eyebrow');
            this.title = this.block.querySelector('.block-text-image__title');
            this.content = this.block.querySelector('.block-text-image__content');
            this.button = this.block.querySelector('.block-text-image__button');
            this.imageWrapper = this.block.querySelector('.block-text-image__image-wrapper');
            this.image = this.block.querySelector('.block-text-image__image');

            this.init();
        }

        init() {
            if (typeof gsap === 'undefined') {
                this.block.classList.add('is-animated');
                return;
            }

            // this.createEntranceAnimation();
            // this.observeVisibility();
        }

        createEntranceAnimation() {
            
        }

        observeVisibility() {
            
        }
    }

    function initTextImageBlocks() {
        const blocks = document.querySelectorAll('.block-text-image[data-animate]');
        
        blocks.forEach(block => {
            if (block.dataset.initialized) return;
            block.dataset.initialized = 'true';
            new TextImageAnimation(block);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTextImageBlocks);
    } else {
        initTextImageBlocks();
    }

    window.TextImageAnimation = TextImageAnimation;

})();
