# Security guide

AfriCode includes security-related utilities, but no framework can make an
application secure without correct configuration and review. Do not assume
every protection below is enabled for every route by default.

## Relevant framework features

- The `html` tagged template escapes interpolated values. Keep untrusted values
  out of raw HTML and review any direct use of `innerHTML`.
- Built-in accounts have passkeys, login limits, two-factor codes, password reset, roles
  and an audit log. See [Accounts, login and permissions](AUTHENTICATION.md),
  including what they do not protect against.
- Security headers, cross-site request blocking and an API rate limit are on by
  default. See [Deployment](../DEPLOYMENT.md).
- Middleware can validate requests or stop a request before the route handler.
- SQL helpers accept bound parameters. Use them instead of concatenating
  untrusted data into SQL.

These features do not replace threat modeling, dependency review, access
control, secure deployment, or testing.

## Application responsibilities

1. Validate and authorize every input and operation on the server.
2. Keep credentials and signing keys in a secret manager or environment
   configuration; never put them in source control or browser code.
3. Use HTTPS in production and configure trusted proxy headers carefully.
4. Apply rate limits appropriate to the endpoint and deployment topology.
5. Restrict CORS to known origins when cross-origin access is needed.
6. Avoid logging credentials, tokens, payment data, or sensitive identifiers.
7. Keep databases, backups, and generated artifacts out of public web roots.
8. Test error paths and access-control boundaries, not only successful flows.

## Fintech limitations

The fintech and compliance modules are scaffolding. They do not connect to
NIDA, TIPS, or the FIU, and must not be used to process real payments, verify
identity, or claim AML/FIU reporting. `mockCompliance` and `mockReporting`
fabricate success for local development only. See
[Fintech module status](compliance/african-compliance.md).

## Reporting a vulnerability

Do not post exploitable details or credentials in a public issue. Follow the
repository's private vulnerability-reporting option if it is enabled, or
contact the maintainers privately through the repository's published contact
channels.
