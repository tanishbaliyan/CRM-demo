# VICIdial CRM — public interactive demo

This standalone static demo uses fictional records and makes no network requests to a CRM, VICIdial, a document provider, or an authentication service. Call actions, outcomes, callbacks and email are simulated in memory. Do not enter real customer information; changes reset on page reload.

This repository is intentionally separate from the private CRM application. It contains only the public presentation, synthetic examples, and GitHub Pages configuration.

To preview locally, run `python3 -m http.server 8080 --bind 127.0.0.1` and open http://localhost:8080.
