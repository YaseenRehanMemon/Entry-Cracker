/**
 * Test all Gemini API keys from environment configuration.
 * Usage: node scripts/test-all-keys.js
 * 
 * Requires GEMINI_API_KEYS environment variable to be set as a JSON array.
 * Example: GEMINI_API_KEYS='["key1", "key2"]' node scripts/test-all-keys.js
 */

const MODEL = "gemini-2.5-flash";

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

async function testKey(key) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${key}`;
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
            return { valid: true, error: null };
        } else {
            return { valid: false, error: data.error?.message?.substring(0, 50) };
        }
    } catch (e) {
        return { valid: false, error: e.message };
    }
}

async function run() {
    const keys = getApiKeys();
    console.log(`\n🧪 Testing ${keys.length} API keys with ${MODEL}...\n`);
    
    const workingKeys = [];
    const failedKeys = [];
    
    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        process.stdout.write(`  [${String(i+1).padStart(2)}] ${key.substring(0, 8)}...${key.substring(key.length - 4)} `);
        
        const result = await testKey(key);
        
        if (result.valid) {
            console.log("✅ WORKING");
            workingKeys.push(key);
        } else {
            console.log(`❌ ${result.error}`);
            failedKeys.push({ error: result.error });
        }
    }
    
    console.log(`\n${'='.repeat(50)}`);
    console.log(`📊 Results: ${workingKeys.length}/${keys.length} keys working`);
    console.log(`${'='.repeat(50)}`);
    
    if (failedKeys.length > 0) {
        console.log(`\n❌ FAILED: ${failedKeys.length} keys did not work`);
    }
}

run();