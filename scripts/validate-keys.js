/**
 * Validate Gemini API keys from environment configuration.
 * Usage: node scripts/validate-keys.js
 * 
 * Requires GEMINI_API_KEYS environment variable to be set as a JSON array.
 */

function getApiKeys() {
  if (!process.env.GEMINI_API_KEYS) {
    console.error("Error: GEMINI_API_KEYS environment variable is not set.");
    console.error("Set it as a JSON array: GEMINI_API_KEYS='[\"key1\", \"key2\"]'");
    process.exit(1);
  }
  try {
    const keys = JSON.parse(process.env.GEMINI_API_KEYS);
    if (!Array.isArray(keys) || keys.length === 0) {
      console.error("Error: GEMINI_API_KEYS must be a non-empty JSON array.");
      process.exit(1);
    }
    return keys;
  } catch (e) {
    console.error("Error: GEMINI_API_KEYS must be a valid JSON array.");
    process.exit(1);
  }
}

async function validateKey(key) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${key}`;
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: "hi" }] }] })
        });
        const data = await response.json();
        return !data.error;
    } catch (e) {
        return false;
    }
}

async function run() {
    const keys = getApiKeys();
    const workingCount = { value: 0 };
    
    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        process.stdout.write(`Validating key ${i+1}/${keys.length}... `);
        const isValid = await validateKey(key);
        if (isValid) {
            console.log("WORKING");
            workingCount.value++;
        } else {
            console.log("FAILED");
        }
    }
    console.log(`\n✅ ${workingCount.value}/${keys.length} keys are valid`);
}

run();