#!/usr/bin/env node
const admin = require("firebase-admin");

const email = process.argv[2];
if (!email) {
  console.error("Usage: node scripts/set-admin.cjs admin@example.com");
  process.exit(2);
}
if (!admin.apps.length) admin.initializeApp();

admin.auth().getUserByEmail(email)
  .then(async (user) => {
    await admin.auth().setCustomUserClaims(user.uid, { admin: true });
    console.log(`Admin claim set for ${email}`);
  })
  .catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
