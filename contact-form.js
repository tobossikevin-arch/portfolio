const contactForm = document.querySelector('#contact-form');
const contactFields = Array.from(contactForm.querySelectorAll('[required]'));
const formStatus = document.querySelector('#form-status');
const submitButton = contactForm.querySelector('button[type="submit"]');
let formStatusKey = '';
let formStatusClass = '';

function setFormStatus(messageKey, className = '') {
  formStatusKey = messageKey;
  formStatusClass = className;
  formStatus.textContent = translations[document.documentElement.lang][messageKey];
  formStatus.classList.remove('text-primary', 'text-success', 'text-danger');

  if (formStatusClass) {
    formStatus.classList.add(formStatusClass);
  }
}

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

    if (formStatusKey) {
      setFormStatus(formStatusKey, formStatusClass);
    }
  });
});

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const invalidField = contactFields.find((field) => !validateField(field));
  if (invalidField) {
    invalidField.focus();
    return;
  }

  submitButton.disabled = true;
  setFormStatus('form-sending', 'text-primary');

  try {
    const response = await fetch('/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams(new FormData(contactForm)).toString()
    });

    if (response.status === 429) {
      setFormStatus('form-rate-limit', 'text-danger');
      return;
    }

    if (!response.ok) {
      throw new Error(`Contact form submission failed with status ${response.status}`);
    }

    contactForm.reset();
    contactFields.forEach((field) => {
      field.setCustomValidity('');
      field.setAttribute('aria-invalid', 'false');
      field.classList.remove('is-invalid');
      document.getElementById(`${field.name}-error`).textContent = '';
    });
    setFormStatus('form-success', 'text-success');
  } catch (error) {
    console.error('Contact form submission failed.', error);
    setFormStatus('form-error', 'text-danger');
  } finally {
    submitButton.disabled = false;
  }
});
