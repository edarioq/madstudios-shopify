/*
  MAD Studios series landing pages: signup form.
  - Validates email and consent with plain-language messages.
  - Adds the chosen-piece tag to the Shopify customer tags before submit.
  - Shows the thank-you message after a signup, including the two cases where
    Shopify reloads the page without confirming it: an email that is already
    on the list, and a return from Shopify's spam check.
  No third-party code. The only thing kept in the browser is a yes/no flag
  for this tab (no name or email), and it is removed once the thank-you shows.
*/
(function () {
  'use strict';

  var FLAG = 'sf-signup-sent';
  var form = document.getElementById('sf-signup');
  var thanks = document.querySelector('[data-sf-thanks]');
  var fields = document.querySelector('[data-sf-fields]');
  var hasErrors = !!document.querySelector('.sf-form__errors');

  function readFlag() {
    try { return window.sessionStorage.getItem(FLAG) === '1'; } catch (e) { return false; }
  }
  function writeFlag(on) {
    try {
      if (on) { window.sessionStorage.setItem(FLAG, '1'); } else { window.sessionStorage.removeItem(FLAG); }
    } catch (e) { /* storage blocked: Shopify's own confirmation still works */ }
  }

  function showThanks() {
    if (!thanks) return;
    if (fields) fields.hidden = true;
    thanks.hidden = false;
    var section = document.getElementById('sf-event');
    if (section) section.scrollIntoView({ block: 'start' });
    thanks.focus({ preventScroll: true });
  }

  var query = window.location.search || '';
  var confirmedByShopify = thanks && !thanks.hidden;
  var cameBackFromForm = query.indexOf('customer_posted=true') !== -1 ||
    query.indexOf('form_type=customer') !== -1 || readFlag();

  if (confirmedByShopify || (cameBackFromForm && !hasErrors)) {
    writeFlag(false);
    showThanks();
    return;
  }
  writeFlag(false);

  if (!form || !fields) return;
  var tagsInput = form.querySelector('[data-sf-tags]');
  if (!tagsInput) return;

  form.noValidate = true;

  var first = form.querySelector('#sf-first');
  var firstError = form.querySelector('#sf-first-error');
  var email = form.querySelector('#sf-email');
  var consent = form.querySelector('#sf-consent');
  var emailError = form.querySelector('#sf-email-error');
  var consentError = form.querySelector('#sf-consent-error');
  var fav = form.querySelector('[data-sf-fav]');
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function cleanTag(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60);
  }

  form.addEventListener('submit', function (event) {
    var firstValue = first ? first.value.trim() : 'n/a';
    var firstOk = firstValue.length > 0;
    var emailValue = email ? email.value.trim() : '';
    var emailOk = emailPattern.test(emailValue);
    var consentOk = consent ? consent.checked : true;

    if (first) first.setAttribute('aria-invalid', String(!firstOk));
    if (firstError) {
      firstError.textContent = firstOk ? '' : 'Enter your first name.';
    }
    if (email) email.setAttribute('aria-invalid', String(!emailOk));
    if (emailError) {
      emailError.textContent = emailOk ? '' : (emailValue ? 'Enter a full email address, like name@email.com.' : 'Enter your email so we can send the invite.');
    }
    if (consent) consent.setAttribute('aria-invalid', String(!consentOk));
    if (consentError) {
      consentError.textContent = consentOk ? '' : 'Check the box so we have your permission to email you.';
    }

    if (!firstOk || !emailOk || !consentOk) {
      event.preventDefault();
      (!firstOk ? first : (!emailOk ? email : consent)).focus();
      return;
    }

    var tags = [tagsInput.getAttribute('data-sf-base')];
    if (fav && fav.value) tags.push('resonated-' + cleanTag(fav.value));
    tagsInput.value = tags.join(', ');
    writeFlag(true);
  });
})();
