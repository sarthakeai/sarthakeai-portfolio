# SarthakEAI.com release safety

Use this checklist for the portfolio Worker only. It does not authorize an upload, promotion, rollback, credential change, or DNS change.

## Prepare a release locally

1. Start from a reviewed commit in a clean checkout. Stop if there are modified or untracked files. Review changes to the lockfile, lifecycle scripts, build config, worker entry point, and new integrations before running them.
2. Use npm with the reviewed package-lock.json for portfolio releases. Do not switch to the legacy pnpm lockfile. Install the locked packages, review any required install scripts, run the dependency audit (including build tools), and run the local release checks. Investigate failing checks rather than skipping them or forcing npm updates.
3. Record the full Git commit ID, package-lock.json SHA-256, built artifact SHA-256, test results, and intended account and Worker. Use an artifact made from that checkout; do not take output from an active development folder.

## Before any approved production action

1. In the portfolio Cloudflare account, check Workers & Pages -> sarthakeai-portfolio -> Settings -> Domains & Routes. Confirm both expected domains are bound; review deploy-capable members, tokens, and recent audit events. Verify GitHub collaborators, deploy keys and rulesets. Do not record token values.
2. Use the named portfolio login and explicit account and Worker, never the generated starter name or default login. Record the observed version and traffic split, review the verified rollback candidate, and stop if either value changes unexpectedly.
3. Treat upload and traffic promotion as separate approvals. After an approved upload, tie the new Worker version ID to the commit and artifact hash. Verify the staged artifact before seeking permission to switch live traffic.

## Recovery rehearsal

Use an isolated staging Worker, synthetic fixtures, and no production credentials, routes, or contact/booking submissions. Exercise switching between two approved test versions, verify the restored version ID, headers, homepage, Shorts, contact and booking behavior, and record elapsed recovery time. An older version ID is not enough to declare it safe. Never exercise a rollback against live traffic as a test.
