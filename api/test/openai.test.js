'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { AzureOpenAI } = require('openai');
const { classifyWithClient } = require('../src/openai');

test('sends predefined concerns through the Azure OpenAI client and parses the response', async () => {
  let sent;
  const client = new AzureOpenAI({
    endpoint:'https://example.openai.azure.com',
    deployment:'sample-model',
    apiVersion:'2024-10-21',
    azureADTokenProvider:async () => 'test-token',
    fetch:async (url, options) => {
      sent = {url:String(url), body:JSON.parse(options.body), authorization:new Headers(options.headers).get('authorization')};
      return new Response(JSON.stringify({
        choices:[{message:{role:'assistant', content:'{"areas":["healthcare"]}'}, finish_reason:'stop', index:0}]
      }), {status:200, headers:{'content-type':'application/json'}});
    }
  });
  const result = await classifyWithClient(client, 'sample-model', ['healthcare_access']);
  assert.deepEqual(result, {areas:['healthcare']});
  assert.match(sent.url, /\/openai\/deployments\/sample-model\/chat\/completions/);
  assert.equal(sent.authorization, 'Bearer test-token');
  assert.deepEqual(JSON.parse(sent.body.messages[1].content), {concerns:['healthcare_access']});
  assert.deepEqual(sent.body.response_format, {type:'json_object'});
});
