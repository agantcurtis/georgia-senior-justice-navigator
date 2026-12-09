# Demonstration intake API

This Azure Functions API accepts only predefined, fictional intake choices. Azure OpenAI suggests service areas for a navigator to review; it does not diagnose, assess urgency, provide legal or medical advice, send referrals, or replace a human decision. The model's output is validated against an allowlist and returned with curated resource links.

**Do not send real names, contact details, health information, or other sensitive information.** The function rejects free text and unknown fields. It is not a secure production intake system. Review privacy, consent, security, retention, accessibility, applicable laws, and human oversight before any real-world use. The prototype's intake interface is disabled for AI requests until a separate gateway is configured.

## Set up locally

1. Install Node.js 22, [Azure Functions Core Tools v4](https://learn.microsoft.com/azure/azure-functions/functions-run-local), and Azure CLI. Create an Azure OpenAI resource and a chat model deployment that supports JSON mode.
2. Assign your development identity the **Cognitive Services OpenAI User** role on the Azure OpenAI resource and sign in with `az login`. Role assignments can take time to propagate.
3. In `api/`, run `npm ci`, copy `local.settings.example.json` to `local.settings.json`, and set the resource endpoint and deployment name. Keep `local.settings.json` private and uncommitted. The Azure OpenAI API version defaults to `2024-10-21`; use a version and deployment compatible with JSON mode. Install and start Azurite if local storage is needed.
4. Run `npm test` and `npm start`. Azure Functions Core Tools does **not** enforce function keys locally by default; local access is not equivalent to deployed authorization.

Example local request, using fictional choices:

```bash
curl -X POST http://localhost:7071/api/intake/triage \
  -H 'Content-Type: application/json' \
  -d '{"concerns":["food","healthcare_access"],"immediateDanger":false}'
```

`concerns` accepts unique values from `food`, `housing`, `transportation`, `healthcare_access`, `insurance`, `legal_questions`, `financial_safety`, `social_isolation`, and `caregiver_support`. At least one is required unless `immediateDanger` is `true`. `immediateDanger` is required and must be a boolean. Extra fields are rejected.

For immediate danger, the API returns `status: "immediate_danger"` and 911 guidance without calling the model. Otherwise, a successful response has `status: "human_review"`, `source: "azure_openai"`, and an `areas` array of suggested IDs, labels, and starting-point URLs. Financial safety concerns always include the safety resource. The response is not a risk score or a determination of urgency. Invalid input returns 400 or 413; configuration errors return 503; AI failures or invalid model output return 502.

## Deploy and connect

1. Create a Node.js 22 Azure Function App and its required storage resources. Enable its system-assigned managed identity and grant it **Cognitive Services OpenAI User** on the Azure OpenAI resource.
2. Configure `AZURE_OPENAI_ENDPOINT`, `AZURE_OPENAI_DEPLOYMENT`, `AZURE_OPENAI_API_VERSION`, and `FUNCTIONS_REQUEST_BODY_SIZE_LIMIT=4096` in the Function App settings. Configure the required Functions runtime and storage settings for your hosting plan. Do not configure an OpenAI API key: the app uses managed identity.
3. From `api/`, deploy with `func azure functionapp publish <FUNCTION_APP_NAME>`. The endpoint is `POST https://<FUNCTION_APP_NAME>.azurewebsites.net/api/intake/triage`.
4. Give a **trusted server** a function-specific key and send it in the `x-functions-key` header. Function keys are shared secrets, not user authentication: restrict access further, rotate keys, and apply appropriate monitoring and rate limits. Never put a function key in GitHub Pages, browser code, a URL, a repository, or logs. A browser integration requires a separately authenticated server-side gateway; none is included here.

## Connect the prototype

Deploy a same-origin HTTPS gateway separately; a static GitHub Pages site alone cannot provide this server-side endpoint. The gateway must authenticate and authorize users, protect against cross-site requests, limit request size and rate, forward only the API's predefined JSON fields to the function with its server-held key, and return the function's JSON and HTTP status without logging intake data. Configure session cookies and hosting appropriately; the browser sends same-origin credentials, not a function key. Return `Cache-Control: no-store`, do not redirect, and allow for the interface's 20-second timeout. The gateway must not expose secrets or bypass the function's validation.

Once the gateway is deployed, set the `intake-gateway` meta tag in `index.html` to its absolute same-origin path, for example `/gateway/intake/triage`. The interface rejects external URLs, query strings, and insecure non-local HTTP. Leave the tag empty to disable AI requests. Local HTTP is allowed only on `localhost` or `127.0.0.1` for development. The interface sends `{"concerns":[...],"immediateDanger":false}` only after confirmation; immediate-danger guidance stays in the browser. Responses must match the `human_review` / `azure_openai` contract described above. Links shown by the interface come from its own curated allowlist, not the gateway response. Changes or resets discard pending results.

The application does not deliberately log request bodies, model responses, or keys. Review Azure host, gateway, and telemetry settings as well as the AI provider's data handling before deployment. This demo accepts no case data from the prototype and does not persist requests. External resource availability and eligibility must be verified.

See Microsoft's [Functions HTTP trigger](https://learn.microsoft.com/azure/azure-functions/functions-bindings-http-webhook-trigger), [function key guidance](https://learn.microsoft.com/azure/azure-functions/function-keys-how-to), and [Azure OpenAI managed identity documentation](https://learn.microsoft.com/azure/ai-foundry/openai/how-to/managed-identity).
