const keys = [
    "AIzaSyDH8ockY2ggihExybLGmpyUGzxySeTU6AU",
    "AIzaSyAV4dk-jwsVEYNuMRm2FuBwGDUxRFViQqg",
    "AIzaSyBJeCg1Qeuxsq_BvYhkg-2jSfqv9r1VLnw"
];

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
    console.log(`\n🧪 Testing gemini-3-flash-preview model...\n`);
    
    for (const key of keys) {
        process.stdout.write(`Testing with key ${key.substring(0, 12)}... `);
        const result = await testModel(key, "gemini-3-flash-preview");
        
        if (result.valid) {
            console.log(`✅ WORKING! Response: "${result.response}"`);
            break;
        } else {
            console.log(`❌ ${result.error}`);
        }
    }
}

run();