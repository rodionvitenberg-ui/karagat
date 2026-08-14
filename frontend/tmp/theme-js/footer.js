/**
 * Footer script (birthday input mask)
 *
 * @package Paisana
 */

(function() {
    'use strict';

    const birthdayInput = document.getElementById('footer-birthday-input');

    if (birthdayInput) {
        birthdayInput.addEventListener('input', () => {
            let value = birthdayInput.value.replace(/\D/g, '').slice(0, 8);

            let mm = value.substring(0, 2);
            let dd = value.substring(2, 4);
            let yyyy = value.substring(4, 8);

            if (mm.length === 1 && parseInt(mm, 10) > 1) {
                mm = '0' + mm;
            }

            if (mm.length === 2) {
                const month = parseInt(mm, 10);
                if (month < 1 || month > 12) {
                    mm = '';
                }
            }

            let formatted = mm;
            if (dd) formatted += '/' + dd;
            if (yyyy) formatted += '/' + yyyy;

            birthdayInput.value = formatted;
        });
    }

    document.querySelectorAll('.form-footer').forEach((form) => {
  const fields = form.querySelectorAll('.field input[required]');

  function validateInput(input) {
    const field = input.closest('.field');
    const ok = input.checkValidity() && input.value.trim() !== '';
    field.classList.toggle('is-invalid', !ok);
    return ok;
  }

  fields.forEach((input) => {
    input.addEventListener('blur', () => validateInput(input));
    input.addEventListener('input', () => validateInput(input));
  });

  form.addEventListener('submit', (e) => {
    let allOk = true;
    fields.forEach((input) => {
      if (!validateInput(input)) allOk = false;
    });
    if (!allOk) e.preventDefault();
  });
});

})();
