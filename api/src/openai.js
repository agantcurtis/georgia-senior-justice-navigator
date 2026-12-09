'use strict';

const { DefaultAzureCredential, getBearerTokenProvider } = require('@azure/identity');
const { AzureOpenAI } = require('openai');

function getClient() {
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const deployment = process.env.AZURE_OPENAI_DEPLOYMENT;
  const apiVersion = process.env.AZURE_OPENAI_API_VERSION || '2024-10-21';
  let url;
  try {
    url = new URL(endpoint);
  } catch {
    throw Object.assign(new Error('Invalid Azure OpenAI endpoint.'), {code:'CONFIGURATION_ERROR'});
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash || !deployment) {
    throw Object.assign(new Error('Invalid Azure OpenAI configuration.'), {code:'CONFIGURATION_ERROR'});
  }
  const azureADTokenProvider = getBearerTokenProvider(new DefaultAzureCredential(), 'https://cognitiveservices.azure.com/.default');
  return new AzureOpenAI({endpoint:url.origin, deployment, apiVersion, azureADTokenProvider, timeout:15000, maxRetries:0});
}

async function classifyWithClient(client, deployment, concerns) {
  const result = await client.chat.completions.create({
    model:deployment,
    messages:[
      {role:'system', content:'Categorize the supplied predefined concerns into relevant support areas. Return only a JSON object with an areas array containing unique values from benefits, legal, healthcare, social, safety. Do not assess urgency, diagnose, give advice, or invent other values. At least one area is required.'},
      {role:'user', content:JSON.stringify({concerns})}
    ],
    response_format:{type:'json_object'}
  });
  const content = result.choices[0]?.message?.content;
  if (!content) throw new Error('Empty model response.');
  return JSON.parse(content);
}

async function classifyWithOpenAI(concerns) {
  return classifyWithClient(getClient(), process.env.AZURE_OPENAI_DEPLOYMENT, concerns);
}

module.exports = {classifyWithOpenAI, classifyWithClient};
