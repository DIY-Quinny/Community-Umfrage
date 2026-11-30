const form = document.querySelector('#survey');
const success = document.querySelector('#success');
const errorBox = document.querySelector('#form-error');
const submitButton = form.querySelector('button[type="submit"]');

const scales = [
  { name: 'originImportance', low: 'überhaupt nicht wichtig', high: 'sehr wichtig' },
  { name: 'comparisonImpact', low: 'überhaupt nicht', high: 'sehr stark' },
  { name: 'copyrightAcceptance', low: 'überhaupt nicht akzeptabel', high: 'vollkommen akzeptabel' },
  { name: 'aiFreeSupport', low: 'auf keinen Fall', high: 'auf jeden Fall' }
];
const reasonFields = {
  originImportance: 'originReason',
  comparisonImpact: 'comparisonReason',
  copyrightAcceptance: 'copyrightReason',
  aiFreeSupport: 'supportReason'
};

for (const scale of scales) {
  const container = document.querySelector(`[data-name="${scale.name}"]`);
  for (let value = 1; value <= 5; value += 1) {
    const label = document.createElement('label');
    label.className = 'scale-option';
    label.innerHTML = `<input type="radio" name="${scale.name}" value="${value}"><span>${value}</span>`;
    container.append(label);
  }
  const legend = document.createElement('div');
  legend.className = 'scale-legend';
  legend.innerHTML = `<span>1 · ${scale.low}</span><span>3 · ${scale.middle || 'neutral'}</span><span>5 · ${scale.high}</span>`;
  container.append(legend);
}

function toggleReason(name, value) {
  const reason = document.querySelector(`[data-reason-for="${name}"]`);
  const isRequired = ['1', '5'].includes(value);
  reason.hidden = !isRequired;
  reason.querySelector('textarea').required = isRequired;
}

for (const { name } of scales) {
  form.addEventListener('change', (event) => {
    if (event.target.name === name) toggleReason(name, event.target.value);
  });
}

const otherToggle = document.querySelector('#other-role-toggle');
const otherWrap = document.querySelector('#other-role-wrap');
otherToggle.addEventListener('change', () => { otherWrap.hidden = !otherToggle.checked; });

const emailWrap = document.querySelector('#email-wrap');
const emailInput = document.querySelector('#email');
form.addEventListener('change', (event) => {
  if (event.target.name !== 'contactPermission') return;
  const allowed = event.target.value === 'yes';
  emailWrap.hidden = !allowed;
  emailInput.required = allowed;
  if (!allowed) emailInput.value = '';
});

function getPayload() {
  const data = new FormData(form);
  return {
    roles: data.getAll('roles'),
    otherRole: data.get('otherRole'),
    originImportance: data.get('originImportance'),
    originReason: data.get('originReason'),
    aiValueImpact: data.get('aiValueImpact'),
    comparisonImpact: data.get('comparisonImpact'),
    comparisonReason: data.get('comparisonReason'),
    aiEmotions: data.get('aiEmotions'),
    conditions: data.get('conditions'),
    copyrightAcceptance: data.get('copyrightAcceptance'),
    copyrightReason: data.get('copyrightReason'),
    aiFreeSupport: data.get('aiFreeSupport'),
    supportReason: data.get('supportReason'),
    contactPermission: data.get('contactPermission'),
    email: data.get('email')
  };
}

function clientErrors(payload) {
  const errors = [];
  if (!payload.roles.length) errors.push('Wähle bitte mindestens eine Rolle aus.');
  if (scales.some(({ name }) => payload[name] === null)) errors.push('Beantworte bitte alle Bewertungsfragen.');
  if (!['less', 'same'].includes(payload.aiValueImpact)) errors.push('Beantworte bitte die Frage zum Wert des Kunstwerks.');
  for (const { name } of scales) {
    if (['1', '5'].includes(payload[name])) {
      if (!String(payload[reasonFields[name]] || '').trim()) {
        errors.push('Begründe bitte Deine Bewertungen mit 1 oder 5.');
        break;
      }
    }
  }
  if (!String(payload.aiEmotions || '').trim() || !String(payload.conditions || '').trim()) errors.push('Beantworte bitte alle offenen Fragen.');
  if (payload.contactPermission === 'yes' && !emailInput.checkValidity()) errors.push('Gib bitte eine gültige E-Mail-Adresse ein.');
  return errors;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorBox.hidden = true;
  const payload = getPayload();
  const errors = clientErrors(payload);
  if (errors.length) {
    errorBox.textContent = errors.join(' ');
    errorBox.hidden = false;
    errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  submitButton.disabled = true;
  submitButton.firstChild.textContent = 'Wird gespeichert … ';
  try {
    const response = await fetch('https://quintus-stierstorfer.de/umfrage-api/responses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error((result.errors || ['Unbekannter Fehler']).join(' '));
    form.hidden = true;
    success.hidden = false;
    success.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (error) {
    errorBox.textContent = error.message || 'Deine Antwort konnte nicht gespeichert werden. Bitte versuche es erneut.';
    errorBox.hidden = false;
    submitButton.disabled = false;
    submitButton.firstChild.textContent = 'Antwort absenden ';
  }
});
