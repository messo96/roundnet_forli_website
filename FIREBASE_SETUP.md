# Firebase setup

The public site remains on its existing GitHub Pages/static hosting. Firebase stores events, newsletter posts, subscribers, ETS products, team-shirt proposals/listings, and order requests; authenticated Cloud Functions provide admin CRUD and privileged operations.

## State is not changed by this repository

No Firebase deploy, data write, email send, or secret creation is performed here. Use no real credentials until access to the `roundnetforliwebsite` project is available.

## Required external setup

1. Confirm access to Firebase project `roundnetforliwebsite`.
2. Enable Authentication and the Google provider.
3. Use the verified Google account `rdnforli@gmail.com` for the admin area; admin authorization is checked server-side against the verified email.
4. Create or confirm Firestore in the intended region.
5. For Cloud Functions, enable a Firebase plan that supports deployment. This is not required for local emulator tests.
6. (Optional, newsletter only) Configure Gmail OAuth:
   - Enable Gmail API in Google Cloud.
   - Use the Gmail account that owns `rdnforli@gmail.com`.
   - Create OAuth client/refresh token with `https://www.googleapis.com/auth/gmail.send`.
7. (Optional, newsletter only) Set server secrets in Firebase Functions:
   - `GMAIL_CLIENT_ID`
   - `GMAIL_CLIENT_SECRET`
   - `GMAIL_REFRESH_TOKEN`
8. (Optional, newsletter only) Set `GMAIL_FROM=rdnforli@gmail.com` and keep `DRY_RUN_EMAIL=true` until manually verified.
9. Copy `.env.example` to `.env` and fill only the public `VITE_FIREBASE_*` values. Leave `VITE_ETS_PLAYERZONE_URL` empty until the official registration URL is available; when known, configure it as an HTTPS build variable. The page opens registration no earlier than 17 March 2027 in `Europe/Rome`, and still requires this URL before enabling its link.

ETS orders and team-shirt proposals are request collection only: there is no online payment or automatic email. Visitors submit name and contact details through callable Functions; the backend validates fields and applies per-IP submission limits. Admins manage club products, review and edit proposals before approval, and can retrieve orders for `.xlsx` export. Never add proposal contact emails to the public `teamShirtListings` documents.

Optional Firebase Secret Manager commands for newsletter email:

```bash
firebase functions:secrets:set GMAIL_CLIENT_ID --project roundnetforliwebsite
firebase functions:secrets:set GMAIL_CLIENT_SECRET --project roundnetforliwebsite
firebase functions:secrets:set GMAIL_REFRESH_TOKEN --project roundnetforliwebsite
```

Do not use GitHub Secrets for these Gmail credentials. GitHub Pages builds only need public Firebase web config as Variables.

## Safe migration

1. Export existing browser `localStorage` values to `migration/local-data.json` using an approved export/backup process.
2. Authenticate the migration machine with Application Default Credentials or a one-off service account outside GitHub.
3. Create a remote backup:
   `cd functions && npm run migrate:backup`
4. Run a no-write comparison:
   `cd functions && npm run migrate:dry-run`
5. Apply only after reviewing the output:
   `node scripts/migrate-firestore.cjs --apply --input=../migration/local-data.json`

The importer creates only missing documents; it never updates or deletes existing Firestore documents. It also writes a timestamped backup under `migration/backups/`.

## Security model

- Firestore rules expose public `events`, `posts`, and sanitized approved ETS team-shirt listings. Only verified admin clients can edit events/posts; public newsletter signups are validated and restricted to creation.
- Subscriber reads/deletions are admin-only; newsletter jobs are inaccessible from the browser.
- ETS proposals, orders, and abuse-limit records are inaccessible from the browser. Order/proposal reads and all ETS mutations/export are callable Functions restricted to the verified admin account.
- Firebase Auth Google sign-in is limited to `rdnforli@gmail.com`; callable Functions independently verify the signed-in email.
- Subscriber email addresses are loaded only after admin authentication and are not persisted to browser localStorage.
- When Firebase is not configured, ETS product previews may use local browser storage, but order and proposal forms do not submit or persist personal data.
- Existing local browser data must be explicitly exported and imported using the add-only migration steps; the app does not automatically write existing local data to Firestore.
- Gmail secrets are Secret Manager values and are never in Vite or source.
- Newsletter sends default to `DRY_RUN_EMAIL=true`.

## Emulator

```bash
cd functions && npm install
npm run build
cd ..
firebase emulators:start --only auth,functions,firestore --project demo-roundnetforliwebsite
```

No real email is sent because the emulator uses no production Gmail refresh token and the function defaults to dry-run mode. ETS submissions in the site preview require the emulator to be reachable; otherwise, the page clearly reports that it did not save the request.
