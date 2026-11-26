const scanBtn = document.getElementById("scanBtn");
const status = document.getElementById("status");
const result = document.getElementById("result");

const rules = [
    {
        name: "Automatic Renewal",
        pattern: /auto.?renew|automatically renew/gi
    },
    {
        name: "Additional Fees",
        pattern: /processing fee|service fee|additional charge|hidden fee/gi
    },
    {
        name: "Refund Restrictions",
        pattern: /non.?refundable|no refunds|all sales are final/gi
    },
    {
        name: "Cancellation Restrictions",
        pattern: /cancellation fee|early termination|advance notice/gi
    },
    {
        name: "Subscription Terms",
        pattern: /free trial|recurring payment|monthly subscription/gi
    },
    {
        name: "Legal Restrictions",
        pattern: /binding arbitration|waive your rights|class action waiver/gi
    }
];

scanBtn.addEventListener("click", async () => {
    scanBtn.disabled = true;
    status.textContent = "Scanning webpage...";
    result.textContent = "";

    try {
        const [tab] = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        const injection = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => document.body.innerText
        });

        const pageText = injection[0].result;
        const findings = [];

        for (const rule of rules) {
            const matches = pageText.match(rule.pattern);

            if (matches) {
                findings.push(
                    "⚠ " + rule.name +
                    "\nFound: " + [...new Set(matches)].join(", ")
                );
            }
        }

        status.textContent = "Scan complete";

        if (findings.length > 0) {
            result.textContent =
                findings.length + " potential concerns found.\n\n" +
                findings.join("\n\n");
        } else {
            result.textContent =
                "No matching warning signs found. This does not guarantee the website is safe.";
        }

    } catch (error) {
        status.textContent = "Scan unsuccessful";
        result.textContent = error.message;
    } finally {
        scanBtn.disabled = false;
    }
});