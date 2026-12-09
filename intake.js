'use strict';

const intakeAreas = {
  benefits: {label:'Benefits', url:'https://georgia.gov/georgia-gateway'},
  legal: {label:'Legal help', url:'https://www.georgialegalaid.org/find-legal-help'},
  healthcare: {label:'Health care', url:'https://findahealthcenter.hrsa.gov/'},
  social: {label:'Social and aging services', url:'https://aging.georgia.gov/programs-and-services/adrc/find-local-assistance'},
  safety: {label:'Safety and reporting', url:'https://georgia.gov/report-elder-abuse'}
};

function intakeGateway(value, location) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return null;
  let url;
  try {
    url = new URL(value, location.href);
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    return null;
  }
  if (url.origin !== location.origin || url.search || url.hash ||
      (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname)))) return null;
  return url.href;
}

function intakeSuggestions(result, concerns) {
  if (!result || result.status !== 'human_review' || result.source !== 'azure_openai' ||
      !Array.isArray(result.areas) || !result.areas.length || result.areas.length > Object.keys(intakeAreas).length) return null;
  const ids = result.areas.map((area) => area?.id);
  if (ids.some((id) => typeof id !== 'string' || !Object.hasOwn(intakeAreas, id)) ||
      new Set(ids).size !== ids.length ||
      (concerns.includes('financial_safety') && !ids.includes('safety'))) return null;
  return ids;
}

if (typeof module !== 'undefined') module.exports = {intakeGateway, intakeSuggestions};

if (typeof document !== 'undefined') {
  const form = document.querySelector('#intake-form');
  const status = document.querySelector('#intake-status');
  const result = document.querySelector('#intake-result');
  const submit = document.querySelector('#intake-submit');
  const gateway = intakeGateway(document.querySelector('meta[name="intake-gateway"]').content.trim(), window.location);
  document.querySelector('#intake-availability').textContent = gateway
    ? 'AI suggestions require the configured gateway and an authorized session.'
    : 'AI suggestions are unavailable until an authenticated gateway is configured. You can still browse resources or use the immediate-danger guidance.';

  let activeRequest = null;
  let revision = 0;
  function clearResult() {
    revision += 1;
    if (activeRequest) activeRequest.abort();
    activeRequest = null;
    submit.disabled = false;
    status.textContent = '';
    result.hidden = true;
    result.replaceChildren();
  }
  form.addEventListener('change', clearResult);
  form.addEventListener('reset', clearResult);

  function showResult(title, message, ids = []) {
    const heading = document.createElement('h2');
    heading.textContent = title;
    const description = document.createElement('p');
    description.textContent = message;
    result.replaceChildren(heading, description);
    if (ids.length) {
      const list = document.createElement('ul');
      ids.forEach((id) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.textContent = intakeAreas[id].label;
        link.href = intakeAreas[id].url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        item.append(link);
        list.append(item);
      });
      result.append(list);
    }
    result.hidden = false;
    result.focus();
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearResult();
    const danger = form.querySelector('input[name="immediate-danger"]:checked');
    if (!danger) {
      status.textContent = 'Select whether someone is in immediate danger.';
      return;
    }
    if (danger.value === 'yes') {
      showResult('Immediate danger: call 911', 'Call 911 now. This tool is not monitored and cannot contact emergency services. No AI request was sent.');
      return;
    }
    const concerns = [...form.querySelectorAll('input[name="concern"]:checked')].map((input) => input.value);
    if (!concerns.length) {
      status.textContent = 'Select at least one support need.';
      return;
    }
    if (!document.querySelector('#intake-consent').checked) {
      status.textContent = 'Confirm that the fictional choices can be sent for AI processing.';
      return;
    }
    if (!gateway) {
      status.textContent = 'AI suggestions are unavailable: an authenticated gateway has not been configured. Review the choices with a navigator or browse resources.';
      return;
    }
    const requestRevision = revision;
    const controller = new AbortController();
    activeRequest = controller;
    submit.disabled = true;
    status.textContent = 'Requesting AI suggestions for human review…';
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(gateway, {
        method:'POST', headers:{'Content-Type':'application/json'}, credentials:'same-origin',
        cache:'no-store', redirect:'error', signal:controller.signal,
        body:JSON.stringify({concerns, immediateDanger:false})
      });
      if (!response.ok) throw new Error('Gateway request failed');
      const data = await response.json();
      const ids = intakeSuggestions(data, concerns);
      if (!ids) throw new Error('Invalid gateway response');
      if (requestRevision !== revision) return;
      status.textContent = '';
      showResult('AI-suggested starting points', 'A navigator must review these suggestions alongside all selected needs. They may be incomplete or incorrect. No referral has been sent.', ids);
    } catch (error) {
      if (requestRevision !== revision) return;
      status.textContent = 'AI suggestions could not be retrieved. Check your authorized session and gateway, then try again or review the choices with a navigator.';
    } finally {
      clearTimeout(timeout);
      if (requestRevision === revision) {
        activeRequest = null;
        submit.disabled = false;
      }
    }
  });
}
