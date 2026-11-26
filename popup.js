const scanBtn = document.getElementById("scanBtn");
const statusEl = document.getElementById("status");
const result = document.getElementById("result");
const modeTitle = document.getElementById("modeTitle");
const modeDescription = document.getElementById("modeDescription");
const tabs = document.querySelectorAll(".tab");

let currentMode = "everyday";

// Friction AI operating modes

const modes = {
    everyday: {
        title: "See beyond the surface.",
        description: "Discover hidden costs, complicated terms, and potential warning signs.",
        rules: [
            {
                name: "Automatic Renewal",
                pattern: /auto.?renew|automatically renew/i,
                advice: "Review renewal dates and cancellation options."
            },
            {
                name: "Additional Fees",
                pattern: /processing fee|service fee|additional charge/i,
                advice: "Verify the total cost before purchasing."
            },
            {
                name: "Refund Restrictions",
                pattern: /non.?refundable|no refunds|all sales are final/i,
                advice: "Review the refund policy before agreeing."
            },
            {
                name: "Subscription Terms",
                pattern: /free trial|recurring payment|monthly subscription/i,
                advice: "Check future payments and trial expiration."
            },
            {
                name: "Privacy Terms",
                pattern: /third.party advertising|share your personal data/i,
                advice: "Review how your information may be shared."
            },
            {
                name: "Cancellation Restrictions",
                pattern: /cancellation fee|early termination|advance notice/i,
                advice: "Check the conditions for ending your agreement."
            }
        ]
    },

    developer: {
        title: "Build without friction.",
        description: "Identify technical restrictions, software licensing terms, and development challenges.",
        rules: [
            {
                name: "API Rate Limits",
                pattern: /rate limit|requests per minute|request quota/i,
                advice: "Review limits before integrating this API."
            },
            {
                name: "Deprecated Features",
                pattern: /deprecated|end of support|no longer supported/i,
                advice: "Check for supported alternatives."
            },
            {
                name: "Software Licensing",
                pattern: /commercial use|license restriction|redistribution/i,
                advice: "Verify whether the license permits your intended use."
            },
            {
                name: "Dependency Requirements",
                pattern: /dependencies|minimum requirements|prerequisites/i,
                advice: "Check compatibility with your development environment."
            },
            {
                name: "Breaking Changes",
                pattern: /breaking change|backward incompatible/i,
                advice: "Review migration instructions before upgrading."
            },
            {
                name: "Usage Costs",
                pattern: /per token|per request|usage.based pricing/i,
                advice: "Estimate costs before deploying your application."
            }
        ]
    },

    productivity: {
        title: "Make every task easier.",
        description: "Discover potential repetitive tasks and workflow automation opportunities.",
        rules: [
            {
                name: "Manual Workflow",
                pattern: /manually enter|manual process|manually update/i,
                advice: "Consider whether this process could be automated."
            },
            {
                name: "Repetitive Tasks",
                pattern: /repeat this step|every day|every week|each time/i,
                advice: "Review whether a reusable workflow would save time."
            },
            {
                name: "File Operations",
                pattern: /rename files|move files|organize files/i,
                advice: "Consider a file management automation with a preview."
            },
            {
                name: "Data Transfer",
                pattern: /copy and paste|data entry|export data/i,
                advice: "Explore safe data transfer or integration tools."
            },
            {
                name: "Scheduled Tasks",
                pattern: /scheduled task|daily report|weekly report/i,
                advice: "Consider a scheduled workflow."
            }
        ]
    }
};

// Switch between operating modes

tabs.forEach(tab => {
    tab.addEventListener("click", () => {
        currentMode = tab.dataset.mode;

        tabs.forEach(item => {
            item.classList.remove("active");
            item.setAttribute("aria-pressed", "false");
        });

        tab.classList.add("active");
        tab.setAttribute("aria-pressed", "true");

        modeTitle.textContent = modes[currentMode].title;
        modeDescription.textContent = modes[currentMode].description;

        statusEl.textContent = "Awaiting analysis";
        result.textContent = "";
    });
});

// Analyze the current webpage

scanBtn.addEventListener("click", async () => {
    scanBtn.disabled = true;
    tabs.forEach(tab => tab.disabled = true);

    statusEl.textContent = "Analyzing webpage...";
    result.textContent = "";

    const selectedMode = modes[currentMode];

    try {
        const [tab] = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        if (!tab || !tab.id) {
            throw new Error("No active webpage found.");
        }

        const injection = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => document.body?.innerText || ""
        });

        const pageText = injection[0]?.result || "";

        if (!pageText.trim()) {
            throw new Error("No readable webpage text found.");
        }

        const findings = [];

        for (const rule of selectedMode.rules) {
            const match = pageText.match(rule.pattern);

            if (match) {
                const start = Math.max(0, match.index - 80);
                const end = Math.min(
                    pageText.length,
                    match.index + match[0].length + 100
                );

                const evidence = pageText
                    .slice(start, end)
                    .replace(/\s+/g, " ")
                    .trim();

                findings.push(
                    "⚠ " + rule.name +
                    "\n\nEvidence: " + evidence +
                    "\n\nRecommendation: " + rule.advice
                );
            }
        }

        statusEl.textContent = "Analysis complete";

        if (findings.length > 0) {
            result.textContent =
                findings.length + " potential findings.\n\n" +
                findings.join("\n\n--------------------\n\n");
        } else {
            result.textContent =
                "No matching patterns found. This does not guarantee the page is safe or free of issues.";
        }

    } catch (error) {
        statusEl.textContent = "Analysis unsuccessful";
        result.textContent =
            "Unable to analyze this page. Try a regular website.\n\n" +
            error.message;
    } finally {
        scanBtn.disabled = false;
        tabs.forEach(tab => tab.disabled = false);
    }
});