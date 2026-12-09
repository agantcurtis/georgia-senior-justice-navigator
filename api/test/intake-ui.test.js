'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { intakeGateway, intakeSuggestions } = require('../../intake');

test('only accepts a same-origin gateway path over HTTPS or local development HTTP', () => {
  const location = new URL('https://example.org/prototype/#intake');
  assert.equal(intakeGateway('/gateway/triage', location), 'https://example.org/gateway/triage');
  for (const value of ['', '//other.example/triage', 'https://other.example/triage', '/triage?key=secret', '/triage#fragment', '/\\other.example/triage']) {
    assert.equal(intakeGateway(value, location), null);
  }
  assert.equal(intakeGateway('/triage', new URL('http://example.org/')), null);
  assert.equal(intakeGateway('/triage', new URL('http://localhost:8000/')), 'http://localhost:8000/triage');
  assert.equal(intakeGateway('/triage', new URL('about:srcdoc')), null);
});

test('accepts only valid AI area IDs and requires safety for financial concerns', () => {
  const response = {status:'human_review', source:'azure_openai', areas:[{id:'benefits'}, {id:'safety'}]};
  assert.deepEqual(intakeSuggestions(response, ['financial_safety']), ['benefits', 'safety']);
  for (const invalid of [
    {...response, source:'safety_rule'},
    {...response, status:'immediate_danger'},
    {...response, areas:[]},
    {...response, areas:[{id:'benefits'}, {id:'benefits'}]},
    {...response, areas:[{id:'unknown'}]},
    {...response, areas:[{id:'benefits'}]},
    {...response, areas:[null]}
  ]) {
    assert.equal(intakeSuggestions(invalid, ['financial_safety']), null);
  }
});
