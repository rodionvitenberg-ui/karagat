/**
 * Terms Block - GSAP Animations
 * 
 * @package La_Caminera
 */

(function() {
    'use strict';

    class TextImageAnimation {
        constructor(element) {
            this.block = element;
            this.title = this.block.querySelector('.block-terms__title');
            this.description = this.block.querySelector('.block-terms__description');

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

    function initTermsBlocks() {
        const blocks = document.querySelectorAll('.block-terms[data-animate]');
        
        blocks.forEach(block => {
            if (block.dataset.initialized) return;
            block.dataset.initialized = 'true';
            new TextImageAnimation(block);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTermsBlocks);
    } else {
        initTermsBlocks();
    }

    window.TextImageAnimation = TextImageAnimation;

})();
