# Accounts, login and permissions

AfriCode has built-in accounts on SQLite or PostgreSQL: sign-up, login,
two-factor codes, password reset, sessions, roles and an audit log.

## Turn it on

```javascript
// africode.config.js
export default {
  auth: {
    endpoints: true,
    appName: 'Duka',
    registration: true, // false: only you create accounts
    requireVerifiedEmail: true,
    roles: {
      admin: ['*'],
      manager: ['invoices:*', 'stock:*'],
      clerk: ['invoices:read', 'stock:read'],
    },
    sendEmail: async ({ to, subject, text }) => {
      // Call your email provider here
    },
  },
};
```

| Environment variable | Needed for                                                                                                                                         |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `APP_URL`            | Links in emails, such as `https://duka.example`. Never taken from the request, which an attacker can forge                                         |
| `AUTH_SECRET`        | Two-factor login. 32 or more random characters (`openssl rand -base64 32`), the same on every server. Keep it: without it only recovery codes work |
| `DATABASE_URL`       | PostgreSQL. See [the database guide](DATABASE.md)                                                                                                  |

Behind a proxy or load balancer, also set `security.trustProxy` to the number
of proxies (`true` means 1), and make sure they add to `X-Forwarded-For`.
Otherwise every visitor shares the proxy's address and its login limit.

In development, emails are printed in the terminal when `sendEmail` is not set.

## Protect a route

```javascript
import { audit, requirePermission } from '@africode/core/core/server/auth.js';

export async function POST(context) {
  const user = await requirePermission(context, 'invoices:approve');
  const { id } = await context.json();
  // ...
  await audit(context, 'invoice.approved', { userId: user.id, detail: { id } });
  return Response.json({ ok: true });
}
```

`requireUser(context)` only needs a login. Both throw when the answer is no and
the server replies 401 or 403, so a route is protected even if it ignores the
result. Always `await` them. For payments and other sensitive actions:

```javascript
await requirePermission(context, 'payments:send', { mfa: true, recentMinutes: 5 });
```

`mfa` needs a two-factor login, and `recentMinutes` a password entered that
recently (send it to `/api/auth/confirm`). Pages can use the same functions in
a `.js` page; set `auth.pages.login` to redirect visitors who are not logged in.

A role check says what kind of thing a user may do. Your route must still check
**which** records they may touch, such as only their own branch's invoices.

## The first administrator

```bash
africode user create owner@duka.example owner "Amina Juma"
africode user grant owner@duka.example admin
```

`create` prints a link for choosing a password. The other commands are `show`,
`link`, `revoke`, `disable`, `enable` and `reset-2fa`.

Roles can also live in the database, for an admin screen:

```javascript
import { assignRole, defineRole, requirePermission } from '@africode/core/core/server/auth.js';

const by = await requirePermission(context, 'roles:manage');
await defineRole('cashier', ['sales:create'], { by });
await assignRole(userId, 'cashier', { by });
```

With `by`, people cannot hand out permissions they do not have themselves.

## Endpoints

All are under `/api/auth/` and take and return JSON. Errors look like
`{ "error": "Wrong code", "code": "INVALID_CODE" }`.

| Request                               | Body                                         |
| ------------------------------------- | -------------------------------------------- |
| `POST register`                       | `email`, `username`, `password`, `full_name` |
| `POST login`                          | `email`, `password`                          |
| `POST login/verify`                   | `challenge`, `code`                          |
| `POST logout`, `POST logout-all`      |                                              |
| `GET me`                              |                                              |
| `POST refresh`                        |                                              |
| `POST confirm`                        | `password`                                   |
| `POST password`                       | `current_password`, `new_password`           |
| `POST password/forgot`                | `email`                                      |
| `POST password/reset`                 | `token`, `password`                          |
| `POST email/verify`                   | `token`                                      |
| `POST email/resend`                   | `email`                                      |
| `GET sessions`, `DELETE sessions/:id` |                                              |
| `POST mfa/setup`                      | `password`                                   |
| `POST mfa/enable`                     | `code`                                       |
| `POST mfa/disable`                    | `password`, `code`                           |

Two-factor can only be turned on after the email address is confirmed, when
`sendEmail` is set. When it is on, `login` answers `{ mfaRequired: true, challenge }`. Ask
for the code and send both to `login/verify`. `mfa/setup` returns a `url` to
show as a QR code, and `mfa/enable` returns ten recovery codes, once.

With `requireVerifiedEmail`, `register` always answers 202, even when the email
or username is taken. The person finds out by email instead.

### Pages you provide

Emailed links open `/reset-password` and `/verify-email` (change them in
`auth.pages`). The token is after the `#`, so it never reaches server logs:

```javascript
const token = new URLSearchParams(location.hash.slice(1)).get('token');
await fetch('/api/auth/password/reset', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ token, password }),
});
```

## What it defends against

| Attack                         | Defence                                                                                                                                                                                |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Guessing passwords             | 5 wrong guesses per account and address in 15 minutes, 50 per account an hour from anywhere, 100 per address. Counted in the database, so restarts and extra servers do not reset them |
| Common passwords               | Refused at sign-up. `passwords: { checkBreached: true }` also asks haveibeenpwned.com, sending only 5 characters of a hash                                                             |
| A stolen password              | Two-factor codes, each usable once, and 5 guesses in 15 minutes                                                                                                                        |
| Finding out who has an account | Same answers and similar timing at login and reset. At sign-up only with `requireVerifiedEmail`                                                                                        |
| A leaked database              | Argon2id passwords; sessions, links and recovery codes stored only as hashes; two-factor secrets encrypted                                                                             |
| Stolen or planted sessions     | `__Host-`, `HttpOnly`, `Secure`, `SameSite=Strict` cookies; a new token at each login; password changes log every device out                                                           |
| Fake links in real emails      | Links use `APP_URL` only, work once, and expire after 30 minutes                                                                                                                       |
| Requests from other sites      | Blocked by the server, and the endpoints accept only JSON                                                                                                                              |
| SQL injection                  | Every value is sent separately from the SQL                                                                                                                                            |

### What it does not do

- **Two-factor codes do not stop live phishing.** Someone tricked into typing a
  code on a fake site can still be robbed. Only passkeys prevent that, and
  AfriCode does not have them yet.
- **An attacker with many addresses can block new devices** from logging in to
  one account for up to an hour. Browsers that logged in before are not
  affected, and a password reset lifts the block.
- **It cannot protect routes you do not protect**, or check who owns a record.
- It has not had an outside security audit. Get one before handling money.

## All settings

| `auth.` option         | Default                                                                                 |
| ---------------------- | --------------------------------------------------------------------------------------- |
| `endpoints`            | `false`                                                                                 |
| `registration`         | `true`                                                                                  |
| `requireVerifiedEmail` | `false`                                                                                 |
| `sendEmail`            |                                                                                         |
| `baseUrl`              | `APP_URL`                                                                               |
| `appName`              | `'AfriCode app'`                                                                        |
| `roles`                | `{}`                                                                                    |
| `pages`                | `{ login: null, resetPassword: '/reset-password', verifyEmail: '/verify-email' }`       |
| `passwords`            | `{ minLength: 8, checkBreached: false }`                                                |
| `sessions`             | `{ idleMs, maxMs }`: 7 days unused, 30 days in all                                      |
| `limits`               | `login`, `account`, `address`, `confirm`, `register`, `email`, each `{ max, windowMs }` |
| `insecureCookies`      | `false`. Set `true` only for a private network without HTTPS, or logins will not stick  |
