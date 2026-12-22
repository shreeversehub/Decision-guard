# Decision Guard

A Rovo agent that checks Jira tickets against team decisions in Confluence.

## Setup
1. Install Node.js 22, then: `npm install -g @forge/cli` and `forge login`
2. `forge create` (choose the Rovo agent template), then `cd` into the folder
3. Copy `app.id` from the generated `manifest.yml`, replace that file with ours, and paste the id in
4. Replace `src/index.js` with ours
5. `npm install @forge/api`
6. `forge deploy`
7. `forge install` for Jira, then run `forge install` again for Confluence (same site)

## Test data
- Confluence page "Decision: session storage", label `decision`:
  "We store login sessions in HttpOnly cookies. Do not use local storage."
- Jira ticket: "Store login sessions in local storage"
- In Rovo chat, choose Decision Guard and ask: "Check DG-1" (use your ticket key)

Also test a ticket that agrees with the decision and one on an unrelated topic.
