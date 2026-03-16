/**
 * Test specific Gemini models with API keys from environment configuration.
 * Usage: node scripts/test-model.js [model-name]
 * 
 * Requires GEMINI_API_KEYS environment variable to be set as a JSON array.
 */

const MODEL = process.argv[2] || "gemini-2.5-flash";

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

async function testModel(key, model) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                contents: [{ parts: [{ text: "Say 'OK'" }] }] 
            })
        });
        const data = await response.json();
        
        if (response.ok && data.candidates) {
            return { valid: true, response: data.candidates[0]?.content?.parts[0]?.text };
        } else {
            return { valid: false, error: data.error?.message?.substring(0, 80) };
        }
    } catch (e) {
        return { valid: false, error: e.message };
    }
}

async function run() {
    const keys = getApiKeys();
    console.log(`\n🧪 Testing ${MODEL} model with ${keys.length} API key(s)...\n`);
    
    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        process.stdout.write(`Testing with key ${i+1}/${keys.length}... `);
        const result = await testModel(key, MODEL);
        
        if (result.valid) {
            console.log(`✅ WORKING! Response: "${result.response}"`);
            process.exit(0);
        } else {
            console.log(`❌ ${result.error}`);
        }
    }
    
    console.log(`\n⚠️  No working keys found for model ${MODEL}`);
    process.exit(1);
}

run();