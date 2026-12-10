const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

test("Firestore rules deny unknown collections", () => {
  const rules = fs.readFileSync(path.resolve(__dirname, "../../firestore.rules"), "utf8");
  assert.match(rules, /allow read, write:\s*if false/);
  assert.match(rules, /match \/\{document=\*\*\}[\s\S]*allow read, write: if false/);
});

test("Gmail dry-run default protects real sends", () => {
  const source = fs.readFileSync(
    path.resolve(__dirname, "../src/index.ts"),
    "utf8",
  );
  assert.match(source, /DRY_RUN_EMAIL\s*\|\|\s*"true"/);
  assert.match(source, /rdnforli@gmail\.com/);
});

test("Migration script never updates or deletes documents", () => {
  const source = fs.readFileSync(
    path.resolve(__dirname, "../scripts/migrate-firestore.cjs"),
    "utf8",
  );
  assert.doesNotMatch(source, /\.update\(/);
  assert.doesNotMatch(source, /\.delete\(/);
  assert.match(source, /existing\.exists/);
});

test("Admin content and subscriber operations require an admin claim", () => {
  const source = fs.readFileSync(
    path.resolve(__dirname, "../src/index.ts"),
    "utf8",
  );
  for (const operation of [
    "createAdminEvent",
    "updateAdminEvent",
    "deleteAdminEvent",
    "createAdminPost",
    "updateAdminPost",
    "deleteAdminPost",
    "listAdminSubscribers",
    "deleteAdminSubscriber",
  ]) {
    const operationSource = source.split(`export const ${operation} = onCall`)[1];
    assert.ok(operationSource, `${operation} is exported`);
    assert.match(operationSource.slice(0, 250), /requireAdmin\(request\)/);
  }
});

test("Migration exports and backups are ignored by git", () => {
  const gitignore = fs.readFileSync(path.resolve(__dirname, "../../.gitignore"), "utf8");
  assert.match(gitignore, /migration\/local-data\.json/);
  assert.match(gitignore, /migration\/backups\//);
});
