const contactForm = document.querySelector('#contact-form');
const contactFields = Array.from(contactForm.querySelectorAll('[name]'));

function validateField(field) {
  const messages = translations[document.documentElement.lang];
  const value = field.value.trim();
  let error = '';

  if (!value) {
    error = messages['validation-required'];
  } else if (field.name === 'name') {
    const letters = value.match(/\p{L}/gu) || [];
    const isValidName = /^[\p{L}\p{M}][\p{L}\p{M} .'\u2019-]*[\p{L}\p{M}]$/u.test(value);

    if (letters.length < 2 || value.length > 80 || !isValidName) {
      error = messages['validation-name'];
    }
  } else if (field.name === 'email') {
    const isValidEmail = value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

    if (!isValidEmail) {
      error = messages['validation-email'];
    }
  } else if (field.name === 'message') {
    const letters = value.match(/\p{L}/gu) || [];
    const isRepeatedCharacter = /(.)\1{5,}/u.test(value);

    if (value.length < 15 || value.length > 2000 || letters.length < 5 || isRepeatedCharacter) {
      error = messages['validation-message'];
    }
  }

  field.setCustomValidity(error);
  field.setAttribute('aria-invalid', String(Boolean(error)));
  field.classList.toggle('is-invalid', Boolean(error));
  document.getElementById(`${field.name}-error`).textContent = error;
  return !error;
}

contactFields.forEach((field) => {
  field.addEventListener('input', () => validateField(field));
  field.addEventListener('blur', () => validateField(field));
});

document.querySelector('#language-toggle').addEventListener('click', () => {
  window.requestAnimationFrame(() => {
    contactFields.forEach((field) => {
      if (field.classList.contains('is-invalid')) {
        validateField(field);
      }
    });
  });
});

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const invalidField = contactFields.find((field) => !validateField(field));
  if (invalidField) {
    invalidField.focus();
    return;
  }

  const formData = new FormData(contactForm);
  const isEnglish = document.documentElement.lang === 'en';
  const subject = isEnglish ? 'Portfolio contact' : 'Contact depuis le portfolio';
  const body = [
    `${isEnglish ? 'Name' : 'Nom'}: ${formData.get('name').toString().trim()}`,
    `Email: ${formData.get('email').toString().trim()}`,
    '',
    formData.get('message').toString().trim()
  ].join('\n');

  window.location.href = `mailto:tobossikevin@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
