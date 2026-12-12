# Fintech and compliance module status

> **This package does not provide production payment, identity-verification, or
> regulatory-reporting integrations.** Do not use the scaffolded fintech
> modules to move money or represent that a person or transaction has been
> screened.

This page describes the current code in `@africode/core` 5.0.15. The presence
of a client class or configuration option does not mean that it is connected
to a live service.

## What is implemented

### NIDA CIG signing

`NIDACIGMiddleware` signs requests with Ed25519 and verifies response
signatures. It requires configured Ed25519 keys and rejects missing signing
material or invalid response signatures.

This implementation has **not** been verified against a live NIDA CIG
endpoint. It is not a complete identity-verification integration, and the
payment journey does not currently use it.

### Local AML risk scoring

`AMLComplianceEngine` evaluates transactions using local rules and risk
scoring. Its FIU report-filing path is not implemented. When a suspicious
transaction reaches that path, the default behavior is to throw rather than
pretend that a report was filed.

## What is not implemented

- NIDA identity lookups or a live CIG integration
- TIPS payment submission, settlement, or reconciliation
- FIU list screening or report filing
- Durable payment state, job queues, or compliance audit storage
- Live verification of regulatory limits against an authoritative data source

`LipaNambaJourney` models a payment journey and performs local validation and
limit calculations. It does not contact NIDA, TIPS, or the FIU and stores
journey state in memory.

## Development-only mocks

`mockCompliance: true` and `mockReporting: true` enable development paths that
fabricate success. Mock payment identifiers use the `MOCK_TIPS_` prefix. These
options do not perform a check, submit a payment, or file a report. Never
enable them in production or describe their output as real compliance.

## Before building a regulated product

Use the framework for non-financial application features if it fits your
project, but implement and independently review the required integrations,
durable state, operational controls, and regulatory processes before handling
real transactions or identity data. Consult qualified compliance and security
professionals for the relevant jurisdiction.

See the root [README](../../README.md) for the module status and
[AGENTS.md](../../AGENTS.md) for rules governing fintech examples.
