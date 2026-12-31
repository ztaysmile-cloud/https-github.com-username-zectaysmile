# Google Creator Authentication & MFA Setup

## Implemented in source

- Auth.js Google OAuth provider.
- Google sign-in accepts profiles only when a stable subject exists and Google reports the email as verified.
- JWT-backed application session with an eight-hour maximum age.
- Creator access is denied unless the signed-in Google subject matches the server-side owner subject.
- Creator access is also denied unless the operator has confirmed the MFA policy using a server-side deployment setting.
- Sign-in alone never grants Owner permissions.

## Google OAuth configuration

Create an OAuth 2.0 Web application credential in the platform operator's Google Cloud project.

Authorized redirect URI for local development:

`http://localhost:3000/api/auth/callback/google`

The production redirect URI must use the final approved app domain:

`https://YOUR-APP-DOMAIN/api/auth/callback/google`

Configure these server-only environment variables in the deployment platform and local `.env.local`:

- `AUTH_GOOGLE_ID`
- `AUTH_GOOGLE_SECRET`
- `AUTH_SECRET` (unique random secret of at least 32 characters)
- `AUTH_OWNER_GOOGLE_SUB` (exact Google subject for the verified owner account)
- `AUTH_MFA_POLICY_CONFIRMED=true` only after MFA has been enabled and checked for the owner account
- Optional: `AUTH_CREATOR_ID=ZSAI-000001-01`

Never commit real values or send secrets in chat.

## MFA limitation and required verification

The standard Google OIDC profile used here exposes a stable subject and verified-email status. It does not provide this app with a reliable, universal proof that every personal Google account completed a second-factor challenge during this particular sign-in.

MFA must therefore be enabled on the owner's Google account (Google Account → Security → 2-Step Verification). If using Google Workspace, enforce 2-Step Verification with the Workspace administrator policy. An operator must verify the account's 2-Step Verification status before setting `AUTH_MFA_POLICY_CONFIRMED=true`.

This setting is an operator attestation, not automatic MFA detection by the app. Until both the owner subject and MFA policy setting are configured, Creator access remains denied.

## Approval Gate

Google authentication and Owner authorization do not approve sensitive operations. Paid provider calls, publishing, wallet transactions, and consequential system changes still require a fresh, explicit, action-scoped Approval Gate.

## Not yet completed

- Google Cloud OAuth client creation and consent-screen verification.
- Secure deployment secret configuration.
- Owner Google subject enrollment and independent verification.
- Database-backed account binding and audit history.
- End-to-end OAuth and MFA policy testing on iPhone/iPad and Android.
- Production deployment.
