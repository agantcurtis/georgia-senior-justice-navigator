'use strict';

const concerns = [
  'food', 'housing', 'transportation', 'healthcare_access', 'insurance',
  'legal_questions', 'financial_safety', 'social_isolation', 'caregiver_support'
];
const resources = {
  benefits: {label:'Benefits', url:'https://georgia.gov/georgia-gateway'},
  legal: {label:'Legal help', url:'https://www.georgialegalaid.org/find-legal-help'},
  healthcare: {label:'Health care', url:'https://findahealthcenter.hrsa.gov/'},
  social: {label:'Social and aging services', url:'https://aging.georgia.gov/programs-and-services/adrc/find-local-assistance'},
  safety: {label:'Safety and reporting', url:'https://georgia.gov/report-elder-abuse'}
};
const notice = 'Demonstration only. A navigator must review these suggestions; this is not legal or medical advice, an emergency service, or a referral.';
const headers = {'Cache-Control':'no-store'};

function response(status, body) {
  return {status, headers, jsonBody:body};
}

function validInput(value) {
  return value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === 2 &&
    Object.hasOwn(value, 'concerns') && Object.hasOwn(value, 'immediateDanger') &&
    typeof value.immediateDanger === 'boolean' &&
    Array.isArray(value.concerns) &&
    (value.immediateDanger || value.concerns.length > 0) &&
    value.concerns.length <= concerns.length &&
    value.concerns.every((item) => typeof item === 'string' && concerns.includes(item)) &&
    new Set(value.concerns).size === value.concerns.length;
}

function validAreas(value) {
  return value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === 1 && Array.isArray(value.areas) &&
    value.areas.length > 0 && value.areas.length <= Object.keys(resources).length &&
    value.areas.every((area) => typeof area === 'string' && Object.hasOwn(resources, area)) &&
    new Set(value.areas).size === value.areas.length;
}

function createTriageHandler(classify) {
  return async (request, context) => {
    let text;
    try {
      text = await request.text();
    } catch {
      return response(400, {error:'Could not read the request body.'});
    }
    if (Buffer.byteLength(text, 'utf8') > 4096) return response(413, {error:'Request body is too large.'});
    let input;
    try {
      input = JSON.parse(text);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      return response(400, {error:'Request body must be valid JSON.'});
    }
    if (!validInput(input)) {
      return response(400, {error:'Provide only unique predefined concerns and a boolean immediateDanger. Do not send personal information.'});
    }
    if (input.immediateDanger) {
      return response(200, {
        status:'immediate_danger',
        source:'safety_rule',
        areas:[],
        guidance:'Call 911 for immediate danger. This service is not monitored and cannot contact emergency services.',
        notice
      });
    }
    try {
      const result = await classify(input.concerns);
      if (!validAreas(result)) {
        context.error('Azure OpenAI returned an invalid triage response.');
        return response(502, {error:'The AI service returned an invalid response. A navigator must review this intake.'});
      }
      const areas = [...result.areas];
      if (input.concerns.includes('financial_safety') && !areas.includes('safety')) areas.push('safety');
      return response(200, {
        status:'human_review',
        source:'azure_openai',
        areas:areas.map((id) => ({id, ...resources[id]})),
        guidance:input.concerns.includes('financial_safety')
          ? 'For suspected exploitation, review Georgia reporting options. Call 911 if someone is in immediate danger.'
          : 'Review the selected concerns and suggested starting points with a navigator.',
        notice
      });
    } catch (error) {
      const configurationError = error?.code === 'CONFIGURATION_ERROR';
      context.error(configurationError ? 'Azure OpenAI configuration is invalid.' : 'Azure OpenAI triage could not be completed.');
      return response(configurationError ? 503 : 502, {
        error:'AI triage is unavailable. A navigator must review this intake.'
      });
    }
  };
}

module.exports = {concerns, createTriageHandler};
