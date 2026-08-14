/**
 * Hero Block - GSAP Animations
 * 
 * Handles entrance animations for the hero block.
 * Requires GSAP core (gsap.min.js)
 * 
 * @package Paisana
 */

(function() {
    'use strict';

    class HeroAnimation {
        constructor(element) {
            this.hero = element;
            this.title = this.hero.querySelector('.block-hero__title');
            this.bg = this.hero.querySelector('.block-hero__bg img, .block-hero__bg video');
            this.titleWords = [];

            this.init();
        }

        init() {
            if (typeof gsap === 'undefined') {
                console.warn('GSAP not loaded. Hero animations disabled.');
                this.hero.classList.add('is-animated');
                return;
            }

            this.splitTitle();
            this.createTimeline();
        }

        splitTitle() {
            if (!this.title) return;

            const text = this.title.textContent.trim();
            const words = text.split(/\s+/);

            const html = words.map(word => 
                `<span class="block-hero__title-word"><span class="block-hero__title-word-inner">${word}</span></span>`
            ).join(' ');

            this.title.innerHTML = html;

            this.titleWords = this.title.querySelectorAll('.block-hero__title-word-inner');
        }

        createTimeline() {
            if (this.titleWords.length > 0) {
                gsap.set(this.titleWords, { 
                    yPercent: 110,
                });
            }

            if (this.bg) {
                gsap.set(this.bg, { 
                    scale: 1.15
                });
            }

            this.tl = gsap.timeline({
                delay: 0.2,
                onComplete: () => {
                    this.hero.classList.add('is-animated');
                }
            });

            if (this.bg) {
                this.tl.to(this.bg, {
                    scale: 1,
                    duration: 2,
                    ease: 'power2.out'
                }, 0);
            }

            if (this.titleWords.length > 0) {
                this.tl.to(this.titleWords, {
                    yPercent: 0,
                    duration: 1.2,
                    ease: 'power4.out',
                    stagger: {
                        amount: 0.4,
                        from: 'start'
                    }
                }, 0.1);
            }
            
        }

        play() {
            if (this.tl) {
                this.tl.play();
            }
        }

        reset() {
            if (this.tl) {
                this.tl.restart();
                this.tl.pause();
            }
        }
    }

    function initHeroBlocks() {
        const heroes = document.querySelectorAll('.block-hero[data-animate]');
        
        heroes.forEach(hero => {
            if (hero.dataset.initialized) return;
            hero.dataset.initialized = 'true';

            new HeroAnimation(hero);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initHeroBlocks);
    } else {
        initHeroBlocks();
    }

    if (typeof wp !== 'undefined' && wp.data) {
        const { subscribe } = wp.data;
        let previousBlocks = null;

        subscribe(() => {
            const blocks = wp.data.select('core/block-editor')?.getBlocks();
            if (blocks !== previousBlocks) {
                previousBlocks = blocks;
                setTimeout(initHeroBlocks, 100);
            }
        });
    }

    document.addEventListener('paisana:reinit', initHeroBlocks);

    window.HeroAnimation = HeroAnimation;

})();
