'use strict';
// All processing is in memory. No submission, storage, analytics or external requests.
const form = document.querySelector('#lift-form');
const result = document.querySelector('#brief-result');
const output = document.querySelector('#brief-output');
const status = document.querySelector('#action-status');
const required = ['location', 'load'];
const category = form.elements.namedItem('category');
const categoryLabels = ['Data-center rigging', 'Aircrane / aerial move', 'Machinery moving / other rigging'];
document.querySelectorAll('[data-project-category]').forEach(link => {
  link.addEventListener('click', () => {
    const chosen = link.getAttribute('data-project-category');
    if (categoryLabels.includes(chosen)) category.value = chosen;
  });
});
form.querySelector('[type="submit"]').disabled = false;
function validateField(name) {
  const field = form.elements.namedItem(name);
  const valid = field.value.trim().length > 0;
  field.setAttribute('aria-invalid', String(!valid));
  document.querySelector(`#${name}-error`).hidden = valid;
  if (!valid) field.setAttribute('aria-describedby', `${name}-error`);
  else field.removeAttribute('aria-describedby');
  return valid;
}
required.forEach(name => form.elements.namedItem(name).addEventListener('input', () => {
  if (form.elements.namedItem(name).hasAttribute('aria-invalid')) validateField(name);
}));
form.addEventListener('submit', event => {
  event.preventDefault();
  const invalid = required.filter(name => !validateField(name));
  if (invalid.length) { form.elements.namedItem(invalid[0]).focus(); return; }
  const value = name => form.elements.namedItem(name).value.trim() || 'Not provided';
  output.value = [
    'PRECISION AIRCRANE & RIGGING - PROJECT BRIEF',
    'LOCAL PREVIEW DRAFT / NOT SENT', '',
    `Project category: ${categoryLabels.includes(category.value) ? category.value : 'Not chosen / general project'}`,
    `Project location: ${value('location')}`,
    `Machinery, scope and destination: ${value('load')}`, '',
    `Estimated weight (unverified): ${value('weight')}`,
    `Dimensions (unverified): ${value('dimensions')}`,
    `Project window: ${value('window')}`,
    `Access and site constraints: ${value('constraints')}`, '',
    'Prepared locally in an independent Crystal Palace concept.',
    'Not a quote, lift plan, feasibility determination or booking.',
    'Nothing has been sent. All details require professional review.'
  ].join('\n');
  result.hidden = false;
  status.textContent = '';
  document.querySelector('#result-title').focus();
});
document.querySelector('#copy').addEventListener('click', async () => {
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(output.value);
    status.textContent = 'Copied to your clipboard. Nothing has been sent.';
  } catch {
    output.focus(); output.select();
    status.textContent = 'Automatic copying is unavailable. Your brief is selected; use your device’s Copy command. Nothing has been sent.';
  }
});
document.querySelector('#download').addEventListener('click', () => {
  const blob = new Blob([output.value], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = 'precision-lift-brief.txt';
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = 'Local download requested. Nothing has been sent.';
});
