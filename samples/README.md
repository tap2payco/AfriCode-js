# AfriCode samples

This directory contains two small sample projects:

- [`basic-app/`](basic-app/) demonstrates a basic page, a small API route,
  theme styles, and a core app entry point.
- [`fintech-kiosk/`](fintech-kiosk/) is an incomplete payment-flow
  demonstration.

The sample files are examples to inspect, not production-ready applications.
Check each sample's `package.json` and source before running it; not every
sample is independently installable or covered by its own test suite.

## Fintech kiosk warning

The fintech kiosk is **not a working payment or compliance integration**. It
does not provide verified NIDA identity checks, official TIPS payment
submission, FIU screening, or FIU report filing. Its source contains placeholder
or illustrative integration code and must not be used with real credentials,
identity data, or transactions.

Do not copy the sample's compliance claims or assume that a successful return
means money moved or a report was filed. The framework's current compliance
status is documented in
[`docs/compliance/african-compliance.md`](../docs/compliance/african-compliance.md).
