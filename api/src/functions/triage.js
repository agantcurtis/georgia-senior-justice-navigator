'use strict';

const { app } = require('@azure/functions');
const { createTriageHandler } = require('../triage');
const { classifyWithOpenAI } = require('../openai');

app.http('triage', {
  methods: ['POST'],
  authLevel: 'function',
  route: 'intake/triage',
  handler: createTriageHandler(classifyWithOpenAI)
});
