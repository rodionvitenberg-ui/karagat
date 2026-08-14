/**
 * Contact Block - Form validation & phone formatting
 *
 * @package Paisana
 */

(function() {
    'use strict';

    function initContactForms() {
        /* ── Phone input formatting ──────────────────── */
        var phoneInput = document.getElementById('contact-phone');

        if (phoneInput && !phoneInput._paisanaInit) {
            phoneInput._paisanaInit = true;

            phoneInput.addEventListener('input', function () {
                var value = phoneInput.value.replace(/\D/g, '');
                if (value.length > 13) value = value.slice(0, 13);

                if (value.startsWith('55')) {
                    value = value.replace(/^55(\d{2})(\d)/, '+55 ($1) $2');
                    value = value.replace(/(\d{5})(\d{4})$/, '$1-$2');
                } else if (value.length === 11 && value[2] === '9') {
                    value = value.replace(/^(\d{2})(\d)/, '($1) $2');
                    value = value.replace(/(\d{5})(\d{4})$/, '$1-$2');
                } else {
                    value = value.replace(/^1?(\d{3})(\d)/, '+1 ($1) $2');
                    value = value.replace(/(\d{3})(\d{4})$/, '$1-$2');
                }

                phoneInput.value = value;
            });
        }

        /* ── Floating-label: ensure placeholder exists ── */
        document.querySelectorAll('.form-contact .field input, .form-contact .field textarea').forEach(function (el) {
            if (!el.hasAttribute('placeholder')) {
                el.setAttribute('placeholder', ' ');
            }
        });

        /* ── Form validation ─────────────────────────── */
        document.querySelectorAll('.form-contact form').forEach(function (form) {
            if (form._paisanaInit) return;
            form._paisanaInit = true;

            function validateControl(control) {
                var field = control.closest('.field');
                if (!field) return;

                var value = (control.value || '').trim();
                var isRequired = control.hasAttribute('required');
                var invalid =
                    (isRequired && value === '') ||
                    (value !== '' && !control.checkValidity());

                field.classList.toggle('is-invalid', invalid);
            }

            form.addEventListener('focusin', function (e) {
                var control = e.target.closest('input, textarea, select');
                if (control) validateControl(control);
            });

            form.addEventListener('input', function (e) {
                var control = e.target.closest('input, textarea, select');
                if (control) validateControl(control);
            });

            form.addEventListener('focusout', function (e) {
                var control = e.target.closest('input, textarea, select');
                if (control) validateControl(control);
            });

            form.addEventListener('submit', function (e) {
                var hasError = false;

                form.querySelectorAll('.field input, .field textarea, .field select').forEach(function (control) {
                    validateControl(control);
                    var field = control.closest('.field');
                    if (field && field.classList.contains('is-invalid')) hasError = true;
                });

                if (hasError) {
                    e.preventDefault();
                    e.stopPropagation();
                }
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initContactForms);
    } else {
        initContactForms();
    }

    document.addEventListener('paisana:reinit', initContactForms);
})();
