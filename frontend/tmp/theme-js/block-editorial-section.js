/**
 * Contact Block - GSAP Animations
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

    const phoneInput = document.getElementById('contact-phone');

if (phoneInput) {
  phoneInput.addEventListener('input', () => {
    let value = phoneInput.value.replace(/\D/g, '');

    if (value.length > 13) value = value.slice(0, 13);

    
    if (value.startsWith('55')) {
      value = value.replace(/^55(\d{2})(\d)/, '+55 ($1) $2');
      value = value.replace(/(\d{5})(\d{4})$/, '$1-$2');
    }
    
    else if (value.length === 11 && value[2] === '9') {
      value = value.replace(/^(\d{2})(\d)/, '($1) $2');
      value = value.replace(/(\d{5})(\d{4})$/, '$1-$2');
    }
    
    else {
      value = value.replace(/^1?(\d{3})(\d)/, '+1 ($1) $2');
      value = value.replace(/(\d{3})(\d{4})$/, '$1-$2');
    }

    phoneInput.value = value;
  });
}

document.querySelectorAll('.form-contact form').forEach((form) => {
  function validateControl(control) {
    const field = control.closest('.field');
    if (!field) return;

    const value = (control.value || '').trim();
    const isRequired = control.hasAttribute('required');

    
    
    const invalid =
      (isRequired && value === '') ||
      (value !== '' && !control.checkValidity());

    field.classList.toggle('is-invalid', invalid);
  }

  
  form.addEventListener('focusin', (e) => {
    const control = e.target.closest('input, textarea, select');
    if (!control) return;
    validateControl(control);
  });

  
  form.addEventListener('input', (e) => {
    const control = e.target.closest('input, textarea, select');
    if (!control) return;
    validateControl(control);
  });

  
  form.addEventListener('focusout', (e) => {
    const control = e.target.closest('input, textarea, select');
    if (!control) return;
    validateControl(control);
  });

  
  form.addEventListener('submit', (e) => {
    let hasError = false;

    form.querySelectorAll('.field input, .field textarea, .field select').forEach((control) => {
      validateControl(control);
      const field = control.closest('.field');
      if (field && field.classList.contains('is-invalid')) hasError = true;
    });

    if (hasError) {
      e.preventDefault();
      e.stopPropagation();
    }
  });
});




})();
