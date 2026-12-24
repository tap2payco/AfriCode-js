# Accounts, login and permissions

AfriCode has built-in accounts on SQLite or PostgreSQL: sign-up, login,
passkeys, two-factor codes, password reset, sessions, roles and an audit log.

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
| `APP_URL`            | Passkeys, and links in emails, such as `https://duka.example`. Never taken from the request, which an attacker can forge                           |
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

`mfa` needs a two-factor or passkey login, and `recentMinutes` a password or
passkey used that recently (send it to `/api/auth/confirm`). For the most
sensitive actions use `{ passkey: true, recentMinutes: 5 }`: only a passkey
counts, and it cannot be phished. Pages can use the same functions in
a `.js` page; set `auth.pages.login` to redirect visitors who are not logged in.

A role check says what kind of thing a user may do. Your route must still check
**which** records they may touch, such as only their own branch's invoices.

## Passkeys

A passkey logs in with a fingerprint, face or PIN on the person's own device.
The browser only offers it on the real site, so a fake site gets nothing. It
needs no email or password, and counts as two-factor.

Passkeys need `APP_URL` to be an `https://` address with a domain name. In
development use `http://localhost:3000`, not `127.0.0.1`.

```html
<input name="email" autocomplete="username webauthn" />
<button id="passkey">Log in with a passkey</button>

<script type="module">
  import { passkeys } from 'africode';

  const done = () => (location.href = '/');
  const failed = (error) => {
    if (error.code !== 'CANCELLED') alert(error.message);
  };
  if (await passkeys.autofillSupported()) {
    passkeys.autofill().then(done, failed); // offers it in the email field
  }
  document.querySelector('#passkey').onclick = () => passkeys.login().then(done, failed);
</script>
```

For a logged-in person, on a settings page:

| Call                            | What it does                                                                         |
| ------------------------------- | ------------------------------------------------------------------------------------ |
| `passkeys.add({ name })`        | Makes one on this device                                                             |
| `passkeys.list()`, `remove(id)` | Each has `id`, `name`, `synced`, `created_at` and `last_used_at`                     |
| `passkeys.confirm()`            | Proves who is there, with a passkey, or with `{ password, code }`                    |
| `passkeys.setOnly(true)`        | Turns password login off. Returns `{ recoveryCodes, passkeys }`, the codes only once |

Being logged in is not enough to change how an account logs in, because a
session can be stolen. The person must have confirmed in the last 10 minutes, or
the error code is `PASSWORD_REQUIRED`:

```javascript
try {
  await passkeys.add({ name });
} catch (error) {
  if (error.code !== 'PASSWORD_REQUIRED') throw error;
  // Ask for the password, and for a two-factor code if error.codeRequired
  await passkeys.confirm({ password, code });
  await passkeys.add({ name });
}
```

Removing one logs out the person's other devices, such as a lost phone. People
are emailed about each change.

### Stopping phishing completely

While the password still works, a fake site can still ask for it. With
`passkeys.setOnly(true)` the password alone no longer logs in, so there is
nothing useful left to steal. Ask for this from administrators and anyone who
handles money.

- It needs `passkeys.confirm()` in the last 10 minutes, turns authenticator codes
  off, and logs out every other device.
- Show the person the `passkeys` it returns, so that they can remove any they do
  not recognize.
- The way back in without a passkey is the password plus a recovery code. Tell
  people to add a second device and keep the codes somewhere safe.
- `login` then answers `{ mfaRequired: true, passkeyOnly: true, challenge }`.
- `africode user reset-2fa <email>` removes someone's passkeys and codes and
  logs them out everywhere, so check who is asking.
- Upgrade every server from 7.0.0 before anyone turns it on. 7.0.0 does not know
  the setting and would accept the password.

A password reset removes the account's passkeys, in case an intruder added one,
unless password login is off.

### Your domain

A passkey belongs to one domain for good. By default that is the one in
`APP_URL`. To share them between `app.duka.example` and `pos.duka.example`, set
this **before** anyone makes one:

```javascript
auth: {
  passkeys: { rpId: 'duka.example', origins: ['https://pos.duka.example'] },
}
```

Every subdomain of `rpId` can ask for these passkeys, but the server accepts
only `APP_URL` and `origins`.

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
| `POST confirm`                        | `password` (and `code`), or `credential`     |
| `POST password`                       | `current_password`, `new_password`           |
| `POST password/forgot`                | `email`                                      |
| `POST password/reset`                 | `token`, `password`                          |
| `POST email/verify`                   | `token`                                      |
| `POST email/resend`                   | `email`                                      |
| `GET sessions`, `DELETE sessions/:id` |                                              |
| `POST mfa/setup`                      | `password`                                   |
| `POST mfa/enable`                     | `code`                                       |
| `POST mfa/disable`                    | `password`, `code`                           |
| `POST passkeys/login/options`         |                                              |
| `POST passkeys/login`                 | `credential`                                 |
| `GET passkeys`, `DELETE passkeys/:id` |                                              |
| `POST passkeys/options`               |                                              |
| `POST passkeys`                       | `credential`, `name`                         |
| `POST passkeys/confirm/options`       |                                              |
| `POST passkeys/only`                  | `enabled`                                    |

The passkey endpoints speak standard WebAuthn JSON, for apps that do not use
the `passkeys` helper.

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
| Live phishing                  | Passkeys, once password login is off for the account                                                                                                                                   |
| A leaked database              | Argon2id passwords; sessions, links and recovery codes stored only as hashes; passkeys stored as public keys, which cannot log in; two-factor secrets encrypted                        |
| Stolen or planted sessions     | `__Host-`, `HttpOnly`, `Secure`, `SameSite=Strict` cookies; a new token at each login; password changes log every device out                                                           |
| Fake links in real emails      | Links use `APP_URL` only, work once, and expire after 30 minutes                                                                                                                       |
| Requests from other sites      | Blocked by the server, and the endpoints accept only JSON                                                                                                                              |
| SQL injection                  | Every value is sent separately from the SQL                                                                                                                                            |

### What it does not do

- **Two-factor codes do not stop live phishing.** Someone tricked into typing a
  code on a fake site can still be robbed. Passkeys do, but only once password
  login is off for that account.
- **Someone with a stolen session and the password** of an account without
  two-factor can add a passkey and turn password login off. The owner is
  emailed, but only an administrator can then return the account
  (`africode user reset-2fa`). Two-factor or passkey-only prevents this.
- **A recovery code can still be phished**, together with the password. Tell
  people never to type one unless they have lost their devices.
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
| `passkeys`             | `{ rpId, origins }`: the domain in `APP_URL`, and no others                             |
| `limits`               | `login`, `account`, `address`, `confirm`, `register`, `email`, each `{ max, windowMs }` |
| `insecureCookies`      | `false`. Set `true` only for a private network without HTTPS, or logins will not stick  |
