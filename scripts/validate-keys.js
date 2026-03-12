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
    const workingKeys = [];
    for (const key of keys) {
        process.stdout.write(`Validating ${key.substring(0, 10)}... `);
        const isValid = await validateKey(key);
        if (isValid) {
            console.log("WORKING");
            workingKeys.push(key);
        } else {
            console.log("FAILED");
        }
    }
    console.log("\nWORKING KEYS:", JSON.stringify(workingKeys, null, 2));
}

run();
