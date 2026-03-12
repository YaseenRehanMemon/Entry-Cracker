const keys = [
    "AIzaSyDH8ockY2ggihExybLGmpyUGzxySeTU6AU",
    "AIzaSyAV4dk-jwsVEYNuMRm2FuBwGDUxRFViQqg",
    "AIzaSyBJeCg1Qeuxsq_BvYhkg-2jSfqv9r1VLnw",
    "AIzaSyBPwzHyxg122kfqkVkzE0QF6c34a4hTehM",
    "AIzaSyAyDAgWwLFtfCDu3lzbazHE4T-QttyaNa0",
    "AIzaSyCj5TlEJLkv9Y0jGXDmDk5Jx7D-TBmPKlc",
    "AIzaSyBNH6nXCakzD-y-6LqDLna9JjwJy96l_7U",
    "AIzaSyDpOdLSGMW6Nenw-ZOxF7i-H85PFsOkq40",
    "AIzaSyCl3BPNomaPvh-lJZYkzeDQJa9XcCDFjOA",
    "AIzaSyC23oBHxE-PFkvPGol4qSjdiSib8yXReBE",
    "AIzaSyDMI-AwdZQVRIprtlC57w6Ph_PZF9tqG3E"
];

const MODEL = "gemini-2.5-flash";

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
            return { valid: false, error: data.error?.message?.substring(0, 60) };
        }
    } catch (e) {
        return { valid: false, error: e.message };
    }
}

async function run() {
    console.log(`\n🧪 Testing ${keys.length} API keys with ${MODEL}...\n`);
    
    const workingKeys = [];
    
    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        process.stdout.write(`  [${i+1}/${keys.length}] ${key.substring(0, 12)}... `);
        
        const result = await testKey(key);
        
        if (result.valid) {
            console.log("✅ WORKING");
            workingKeys.push(key);
        } else {
            console.log(`❌ ${result.error}`);
        }
    }
    
    console.log(`\n📊 Results: ${workingKeys.length}/${keys.length} keys working`);
    
    if (workingKeys.length > 0) {
        console.log("\n✅ Working Keys:");
        workingKeys.forEach(k => console.log(`  ${k}`));
    } else {
        console.log("\n⚠️  No working keys found. All keys may have exceeded quota or are invalid.");
    }
}

run();