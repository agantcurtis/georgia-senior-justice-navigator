'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createTriageHandler } = require('../src/triage');

const request = (body) => ({text:async () => typeof body === 'string' ? body : JSON.stringify(body)});
const context = {error() {}};

test('returns curated resources for a valid AI classification', async () => {
  const handler = createTriageHandler(async (selected) => {
    assert.deepEqual(selected, ['food', 'healthcare_access']);
    return {areas:['benefits', 'healthcare']};
  });
  const result = await handler(request({concerns:['food', 'healthcare_access'], immediateDanger:false}), context);
  assert.equal(result.status, 200);
  assert.equal(result.headers['Cache-Control'], 'no-store');
  assert.equal(result.jsonBody.status, 'human_review');
  assert.deepEqual(result.jsonBody.areas.map((area) => area.id), ['benefits', 'healthcare']);
  assert.match(result.jsonBody.notice, /navigator must review/);
});

test('prioritizes immediate danger without calling the model', async () => {
  const handler = createTriageHandler(() => { throw new Error('Model must not be called'); });
  const result = await handler(request({concerns:[], immediateDanger:true}), context);
  assert.equal(result.status, 200);
  assert.equal(result.jsonBody.source, 'safety_rule');
  assert.match(result.jsonBody.guidance, /911/);
});

test('includes safety resources for financial safety concerns even if the model omits them', async () => {
  const handler = createTriageHandler(async () => ({areas:['legal']}));
  const result = await handler(request({concerns:['financial_safety'], immediateDanger:false}), context);
  assert.deepEqual(result.jsonBody.areas.map((area) => area.id), ['legal', 'safety']);
  assert.match(result.jsonBody.guidance, /reporting/);
});

test('rejects free text, unknown fields, duplicates and malformed requests before calling AI', async () => {
  const handler = createTriageHandler(() => { throw new Error('Model must not be called'); });
  for (const body of [
    {concerns:['food'], immediateDanger:false, name:'Example'},
    {concerns:['a personal message'], immediateDanger:false},
    {concerns:['food', 'food'], immediateDanger:false},
    {concerns:[], immediateDanger:false},
    {concerns:['food'], immediateDanger:'false'},
    'not json'
  ]) {
    assert.equal((await handler(request(body), context)).status, 400);
  }
  assert.equal((await handler(request('x'.repeat(4097)), context)).status, 413);
});

test('returns errors rather than success for invalid model output and provider failure', async () => {
  const input = request({concerns:['food'], immediateDanger:false});
  for (const output of [{areas:[]}, {areas:['benefits', 'unknown']}, {areas:['legal', 'legal']}, {areas:['legal'], advice:'extra'}]) {
    const result = await createTriageHandler(async () => output)(input, context);
    assert.equal(result.status, 502);
  }
  const failure = await createTriageHandler(async () => { throw new Error('secret details'); })(input, context);
  assert.equal(failure.status, 502);
  assert.doesNotMatch(JSON.stringify(failure.jsonBody), /secret details/);
  const config = await createTriageHandler(async () => { throw Object.assign(new Error('missing'), {code:'CONFIGURATION_ERROR'}); })(input, context);
  assert.equal(config.status, 503);
});
