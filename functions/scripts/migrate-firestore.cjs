#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const admin = require("firebase-admin");

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run") || !args.includes("--apply");
const backupOnly = args.includes("--backup-only");
const inputArg = args.find((arg) => arg.startsWith("--input="));
const inputPath = inputArg
  ? inputArg.slice("--input=".length)
  : path.resolve(__dirname, "../../migration/local-data.json");
const backupDir = path.resolve(__dirname, "../../migration/backups");

if (!admin.apps.length) admin.initializeApp();
const db = admin.firestore();

async function backupCollection(name) {
  const snapshot = await db.collection(name).get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

async function main() {
  fs.mkdirSync(backupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const collections = ["events", "posts", "subscribers", "newsletterJobs"];
  const backup = {};
  for (const name of collections) {
    backup[name] = await backupCollection(name);
  }
  const backupPath = path.join(backupDir, `firestore-backup-${stamp}.json`);
  fs.writeFileSync(backupPath, JSON.stringify(backup, null, 2));
  console.log(`Backup written: ${backupPath}`);
  if (backupOnly) return;

  if (!fs.existsSync(inputPath)) {
    console.log(`Input not found: ${inputPath}`);
    console.log("Use --input=... with an exported JSON object containing events/posts/subscribers.");
    process.exitCode = 2;
    return;
  }
  const input = JSON.parse(fs.readFileSync(inputPath, "utf8"));
  for (const name of ["events", "posts", "subscribers"]) {
    for (const item of input[name] || []) {
      const id = String(item.id || "");
      if (!id) throw new Error(`Missing id in ${name}`);
      const ref = db.collection(name).doc(id);
      if (dryRun) {
        const existing = await ref.get();
        console.log(existing.exists
          ? `SKIP existing ${name}/${id}`
          : `CREATE ${name}/${id}`);
        continue;
      }
      const existing = await ref.get();
      if (existing.exists) {
        console.log(`SKIP existing ${name}/${id}`);
        continue;
      }
      const copy = { ...item };
      delete copy.id;
      await ref.create(copy);
      console.log(`CREATED ${name}/${id}`);
    }
  }
  if (dryRun) console.log("Dry run complete. No documents changed.");
}
