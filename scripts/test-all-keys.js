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
    "AIzaSyDMI-AwdZQVRIprtlC57w6Ph_PZF9tqG3E",
    "AIzaSyDZBgC_LAeRwT9Ar8deZOgTXbWFGxzAKQU",
    "AIzaSyDnfHlfwEFJ65zc2-7YAdidj3sOPRqQD3w",
    "AIzaSyDwsH2rUig_KeFHqvycRH_hFUChX453RJk",
    "AIzaSyAqAssqpo9RaBmf_HB0rA1hNtmX3Owv0sE",
    "AIzaSyDexcyAUSropwdksRjxZJEWSWo-5uehnoc",
    "AIzaSyB-iBpu4u_9FgC7q1ysn4Jcqs7ONjleyo",
    "AIzaSyBaJWfsgTaXwkNy711OXHIcBNe8dV7fF_8",
    "AIzaSyCJAus6nrOanNRhWu0rkJJ6Z4CecouJE1E",
    "AIzaSyCXgyhhuF5oK2PhNkD1jmvgyOzdPO0roKE",
    "AIzaSyAf-G9zc9NZfvb4dSD3eLNbgawrI-XV2tc",
    "AIzaSyDN9IRDl26uaWqZXyQ1T8NE02b3zrUG67s",
    "AIzaSyD1QQI-cNFcX-FMr9GRpeZVUrR7q3Q9h7o",
    "AIzaSyBmiWMG68oSHY4PbilS44YMTITJywAbnoY",
    "AIzaSyDeYREunDLrYlBrb1xbAVaNi4xIIFnJk6w",
    "AIzaSyATMv5Hjln4OYk_4-rQk1jHuXtuO0y1J8c"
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
            return { valid: false, error: data.error?.message?.substring(0, 50) };
        }
    } catch (e) {
        return { valid: false, error: e.message };
    }
}

async function run() {
    console.log(`\n🧪 Testing ${keys.length} API keys with ${MODEL}...\n`);
    
    const workingKeys = [];
    const failedKeys = [];
    
    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        process.stdout.write(`  [${String(i+1).padStart(2)}] ${key.substring(0, 12)}... `);
        
        const result = await testKey(key);
        
        if (result.valid) {
            console.log("✅ WORKING");
            workingKeys.push(key);
        } else {
            console.log(`❌ ${result.error}`);
            failedKeys.push({ key, error: result.error });
        }
    }
    
    console.log(`\n${'='.repeat(50)}`);
    console.log(`📊 Results: ${workingKeys.length}/${keys.length} keys working`);
    console.log(`${'='.repeat(50)}`);
    
    if (workingKeys.length > 0) {
        console.log("\n✅ WORKING KEYS (add these to .env):");
        console.log("GEMINI_API_KEYS=" + JSON.stringify(workingKeys, null, 2));
    }
    
    if (failedKeys.length > 0) {
        console.log(`\n❌ FAILED KEYS (${failedKeys.length}):`);
        failedKeys.forEach(f => {
            console.log(`  ${f.key.substring(0, 15)}... - ${f.error}`);
        });
    }
}

run();