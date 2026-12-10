# Firebase setup

The public site remains on its existing GitHub Pages/static hosting. Firebase stores events, newsletter posts, and subscribers; authenticated Cloud Functions provide admin CRUD and privileged email operations.

## State is not changed by this repository

No Firebase deploy, data write, email send, or secret creation is performed here. Use no real credentials until access to the `roundnetforliwebsite` project is available.

## Required external setup

1. Confirm access to Firebase project `roundnetforliwebsite`.
2. Enable Authentication and the Email/Password provider.
3. Create the admin user in Firebase Auth. Do not commit its password.
4. Set the custom admin claim:
   `node functions/scripts/set-admin.cjs admin@example.com`
5. Create or confirm Firestore in the intended region.
6. Configure Gmail OAuth:
   - Enable Gmail API in Google Cloud.
   - Use the Gmail account that owns `rdnforli@gmail.com`.
   - Create OAuth client/refresh token with `https://www.googleapis.com/auth/gmail.send`.
7. Set server secrets in Firebase Functions:
   - `GMAIL_CLIENT_ID`
   - `GMAIL_CLIENT_SECRET`
   - `GMAIL_REFRESH_TOKEN`
8. Set `GMAIL_FROM=rdnforli@gmail.com` and keep `DRY_RUN_EMAIL=true` until manually verified.
9. Copy `.env.example` to `.env` and fill only the public `VITE_FIREBASE_*` values.

Example Firebase Secret Manager commands:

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

- Firestore rules deny direct writes and only expose public `events` and `posts`.
- Subscribers and newsletter jobs are inaccessible from the browser.
- Firebase Auth custom claims mark the admin role; event/post CRUD and subscriber-list access/deletion are authenticated Cloud Functions.
- Subscriber email addresses are loaded only after admin authentication and are not persisted to browser localStorage.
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

No real email is sent because the emulator uses no production Gmail refresh token and the function defaults to dry-run mode.
