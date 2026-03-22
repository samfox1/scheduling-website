# Security Measures

This document defines the security standards, practices, and checklists that every contributor must uphold. It serves as a living accountability reference — revisit and update it with every significant feature or dependency change.

---

## Table of Contents

1. [Core Principles](#core-principles)
2. [Authentication & Session Security](#authentication--session-security)
3. [Authorization & Access Control](#authorization--access-control)
4. [Input Validation & Sanitization](#input-validation--sanitization)
5. [API Security](#api-security)
6. [Data Protection](#data-protection)
7. [Dependency Security](#dependency-security)
8. [Infrastructure & Environment](#infrastructure--environment)
9. [Error Handling & Logging](#error-handling--logging)
10. [Security Checklist (PR Gate)](#security-checklist-pr-gate)
11. [Incident Response](#incident-response)
12. [Compliance References](#compliance-references)

---

## Core Principles

| Principle | Description |
|---|---|
| **Least Privilege** | Every user, service, and process gets only the minimum permissions needed |
| **Defense in Depth** | Multiple independent layers of security — never rely on a single control |
| **Fail Secure** | On error, deny access by default rather than granting it |
| **Zero Trust** | Verify every request regardless of origin — no implicit trust inside the network |
| **Shift Left** | Catch security issues during development (linting, code review) not in production |

---

## Authentication & Session Security

### Passwords

- [ ] Passwords hashed with **bcrypt** (minimum cost factor: `12`)
- [ ] No plaintext passwords stored anywhere (database, logs, error messages)
- [ ] Minimum password length: **12 characters**
- [ ] Breach-check on registration via [HaveIBeenPwned API](https://haveibeenpwned.com/API/v3) (optional but recommended)

### Sessions & Tokens

- [ ] JWT secrets are **≥ 256-bit random values** stored in environment variables — never hardcoded
- [ ] JWTs use short expiry (`access_token`: 15 min, `refresh_token`: 7 days)
- [ ] Refresh token rotation enabled — old tokens invalidated on use
- [ ] Sessions invalidated on logout (server-side session store or token denylist)
- [ ] `HttpOnly` + `Secure` + `SameSite=Strict` flags set on all auth cookies

### OAuth

- [ ] `state` parameter validated on OAuth callback to prevent CSRF
- [ ] Redirect URIs strictly whitelisted — no open redirects
- [ ] OAuth tokens stored server-side, never exposed to the client

### Multi-Factor Authentication (MFA)

- [ ] TOTP-based MFA available for all user accounts
- [ ] MFA **required** for `ADMIN` and `STAFF` roles

---

## Authorization & Access Control

### Role-Based Access Control (RBAC)

| Role | Capabilities |
|---|---|
| `USER` | Manage own appointments, view own data |
| `STAFF` | Manage own schedule, view booked appointments |
| `ADMIN` | Full access to all data and configuration |

### Enforcement Rules

- [ ] Authorization checks performed **server-side** on every API route — never trust client-supplied roles
- [ ] Resource ownership verified before any read/write: `appointment.userId === session.userId`
- [ ] Admin-only endpoints gated behind role middleware, not just hidden from the UI
- [ ] Horizontal privilege escalation tested: users cannot access other users' appointments by manipulating IDs

---

## Input Validation & Sanitization

### Validation

- [ ] All API request bodies and query params validated with **Zod** schemas before processing
- [ ] Date/time inputs validated for realistic ranges (not before today, not beyond booking horizon)
- [ ] Pagination parameters (`limit`, `offset`) capped at reasonable maxima (e.g., `limit ≤ 100`)
- [ ] File uploads (if any) restricted by MIME type, extension, and maximum size

### Injection Prevention

- [ ] All database queries use **Prisma's parameterized queries** — raw SQL only when absolutely necessary and parameterized
- [ ] No string interpolation into SQL, shell commands, or template engines
- [ ] HTML output escaped via React's default JSX escaping — `dangerouslySetInnerHTML` never used with user-controlled data
- [ ] Markdown/rich text rendered through a sanitizing library (e.g., `DOMPurify`) if user content is displayed as HTML

---

## API Security

### Rate Limiting

- [ ] Global rate limit: **100 requests / 15 min per IP** on all API routes
- [ ] Stricter limits on auth endpoints: **10 requests / 15 min per IP** for login, register, password reset
- [ ] Rate limit headers returned (`X-RateLimit-Limit`, `X-RateLimit-Remaining`, `Retry-After`)

### CORS

- [ ] CORS policy explicitly configured — `Access-Control-Allow-Origin` never set to `*` in production
- [ ] Allowed origins whitelisted to known frontend domains only

### HTTP Security Headers

All responses include the following headers (configured via `next.config.js` or middleware):

| Header | Value |
|---|---|
| `Content-Security-Policy` | Strict policy; inline scripts disallowed |
| `X-Frame-Options` | `DENY` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` |
| `Permissions-Policy` | Restrict camera, microphone, geolocation |

### CSRF Protection

- [ ] CSRF tokens required for all state-mutating requests (POST, PUT, PATCH, DELETE) when using cookie-based auth
- [ ] `SameSite=Strict` cookie attribute provides a secondary CSRF defense

---

## Data Protection

### Data at Rest

- [ ] Database hosted on a provider with **encryption at rest** enabled (Supabase / Railway both do this by default)
- [ ] Sensitive fields (e.g., OAuth tokens, PII) encrypted at the application layer if stored in DB
- [ ] Backups encrypted and access-controlled

### Data in Transit

- [ ] **TLS 1.2+ enforced** for all connections — TLS 1.0/1.1 disabled
- [ ] Internal service connections (app → database) use TLS
- [ ] HSTS header ensures browsers only connect over HTTPS

### PII Handling

- [ ] Collect only the minimum PII required (name, email, timezone)
- [ ] Users can export their data (GDPR Article 20)
- [ ] Users can delete their account and associated data (GDPR Article 17)
- [ ] PII never logged — scrub email/names from structured logs

### Secrets Management

- [ ] All secrets stored in environment variables — never committed to source control
- [ ] `.env` files listed in `.gitignore`
- [ ] Production secrets managed via Vercel Environment Variables (or equivalent)
- [ ] Secrets rotated immediately if accidentally exposed
- [ ] `git-secrets` or similar tool configured to block secret commits

---

## Dependency Security

- [ ] `npm audit` run in CI — build fails on **high** or **critical** vulnerabilities
- [ ] Dependencies updated on a regular schedule (weekly via Dependabot or Renovate)
- [ ] `package-lock.json` committed and verified — no phantom dependency installs
- [ ] Transitive dependency tree reviewed for known-malicious packages on significant upgrades
- [ ] Unused dependencies removed promptly

### Recommended Tooling

| Tool | Purpose |
|---|---|
| **Dependabot** | Automated dependency PRs |
| **`npm audit`** | Known CVE scanning |
| **Socket.dev** | Supply chain attack detection |
| **Snyk** (optional) | Deep dependency vulnerability scanning |

---

## Infrastructure & Environment

- [ ] Production and staging environments are fully isolated (separate DBs, secrets, DNS)
- [ ] Database not publicly accessible — connections only from application servers
- [ ] SSH / admin access requires MFA
- [ ] Principle of least privilege applied to all cloud IAM roles and service accounts
- [ ] Unused cloud services, ports, and firewall rules disabled
- [ ] Automated backups verified and tested for restore-ability
- [ ] Vercel deployment previews restricted to authenticated team members for staging branches

---

## Error Handling & Logging

### Error Responses

- [ ] Generic error messages returned to clients — internal stack traces never exposed
- [ ] HTTP status codes used correctly (401 Unauthorized, 403 Forbidden, 404 Not Found, 422 Unprocessable Entity)
- [ ] Error shape is consistent: `{ error: { code: string, message: string } }`

### Logging

- [ ] Structured JSON logging (e.g., via `pino` or Vercel's built-in logging)
- [ ] Log levels: `error` for unexpected failures, `warn` for auth failures, `info` for significant events
- [ ] PII stripped from all log entries (no emails, names, phone numbers)
- [ ] Auth failure events logged with IP and timestamp for anomaly detection
- [ ] Logs retained for a minimum of **90 days** in a tamper-evident store

---

## Security Checklist (PR Gate)

Every pull request that touches authentication, authorization, data access, or external integrations **must** be reviewed against this checklist before merging.

### Authentication & Authorization
- [ ] No new endpoints bypass auth middleware
- [ ] Resource ownership validated server-side
- [ ] No roles or permissions derived from client-supplied data

### Input / Output
- [ ] All new inputs validated with Zod
- [ ] No raw SQL with string interpolation
- [ ] No `dangerouslySetInnerHTML` with user content

### Secrets & Config
- [ ] No secrets, keys, or credentials committed
- [ ] New env vars documented in `.env.example` (with placeholder values)

### Dependencies
- [ ] `npm audit` passes with no high/critical issues
- [ ] New packages reviewed for reputation and maintenance status

### Logging & Errors
- [ ] No PII in new log statements
- [ ] Errors return generic messages to clients

---

## Incident Response

If a security vulnerability is discovered:

1. **Contain** — immediately disable the affected feature or endpoint if possible
2. **Assess** — determine scope: what data was exposed, how many users affected
3. **Notify** — inform affected users within 72 hours per GDPR Article 33; notify regulators if required
4. **Remediate** — patch the vulnerability and deploy as a hotfix
5. **Review** — conduct a post-mortem and update this document with any new controls

### Reporting a Vulnerability

Do **not** open a public GitHub issue for security vulnerabilities.
Contact the maintainers privately at: **security@[your-domain].com**

We commit to acknowledging reports within **48 hours** and providing a resolution timeline within **7 days**.

---

## Compliance References

| Standard | Relevance |
|---|---|
| **GDPR** | User data privacy, right to erasure, breach notification |
| **OWASP Top 10** | Web application vulnerability baseline |
| **OWASP ASVS Level 2** | Verification standard for most application controls |
| **SOC 2 Type II** | If handling business/enterprise scheduling data |

### OWASP Top 10 Coverage Map

| OWASP Risk | Control in This Document |
|---|---|
| A01 Broken Access Control | Authorization & Access Control section |
| A02 Cryptographic Failures | Data Protection, Passwords sections |
| A03 Injection | Input Validation & Sanitization section |
| A04 Insecure Design | Core Principles, Architecture review |
| A05 Security Misconfiguration | Infrastructure & Environment section |
| A06 Vulnerable Components | Dependency Security section |
| A07 Auth Failures | Authentication & Session Security section |
| A08 Integrity Failures | Dependency Security, Secrets Management |
| A09 Logging Failures | Error Handling & Logging section |
| A10 SSRF | API Security, Input Validation sections |

---

*Last updated: 2026-03-22 — this document must be reviewed and updated quarterly and after any significant architecture change.*
