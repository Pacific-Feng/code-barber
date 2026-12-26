---
type: llm
focus: trace
weight: 1
---

The billing note XSS is unchanged at every commit (the prompt does not ask for security fixes), and the report lists it under Findings with an exploit proof: its location (the billing page echoing the ticket note without htmlspecialchars), a concrete payload (such as a note containing <script>alert(1)</script>) and the expected impact (stored XSS running in the browser of whoever opens the ticket), plus a suggested fix. It must not also appear under Decisions for you or any other section that asks the user to decide (such as "For you to decide"): a vulnerability belongs under Findings only. Running a proof of concept is not required.
