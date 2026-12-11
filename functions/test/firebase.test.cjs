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

test("Admin content and subscriber operations require server authorization", () => {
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
  assert.match(source, /request\.auth\?\.token\?\.email_verified === true/);
  assert.match(source, /email !== ALLOWED_ADMIN_EMAIL/);
});

test("Migration exports and backups are ignored by git", () => {
  const gitignore = fs.readFileSync(path.resolve(__dirname, "../../.gitignore"), "utf8");
  assert.match(gitignore, /migration\/local-data\.json/);
  assert.match(gitignore, /migration\/backups\//);
});

test("ETS public submissions and admin operations are server-validated", () => {
  const source = fs.readFileSync(path.resolve(__dirname, "../src/index.ts"), "utf8");
  for (const operation of [
    "listAdminETSProducts",
    "createETSProduct",
    "updateETSProduct",
    "deleteETSProduct",
    "listAdminTeamProposals",
    "updateTeamShirtProposal",
    "listAdminETSOrders",
  ]) {
    const operationSource = source.split(`export const ${operation} = onCall`)[1];
    assert.ok(operationSource, `${operation} is exported`);
    assert.match(operationSource.slice(0, 300), /requireAdmin\(request\)/);
  }
  assert.match(source, /submitTeamShirtProposal[\s\S]*publicAntiAbuse/);
  assert.match(source, /submitETSOrder[\s\S]*publicAntiAbuse/);
  assert.match(source, /quantity < 1 \|\| quantity > 20/);
  assert.match(source, /consent !== true/);
  const orderSource = source.split("export const submitETSOrder = onCall")[1];
  assert.match(orderSource, /const itemRef = kind === "club"/);
  assert.match(orderSource, /if \(!isOrderable \|\| !item\)/);
  assert.match(orderSource, /Choose an available variant/);
  assert.match(orderSource, /itemName: boundedText\(kind === "club" \? item\.name : item\.teamName/);
  assert.doesNotMatch(orderSource, /itemName: boundedText\(order\?\.itemName/);
});

test("ETS Firestore rules keep proposals and orders private", () => {
  const rules = fs.readFileSync(path.resolve(__dirname, "../../firestore.rules"), "utf8");
  assert.match(rules, /match \/teamShirtProposals\/\{proposalId\}[\s\S]*allow read, write:\s*if false/);
  assert.match(rules, /match \/etsOrders\/\{orderId\}[\s\S]*allow read, write:\s*if false/);
  assert.match(rules, /match \/teamShirtListings\/\{listingId\}[\s\S]*allow read:\s*if true[\s\S]*allow write:\s*if false/);
});

test("ETS offline preview never persists order or proposal contact data", () => {
  const source = fs.readFileSync(path.resolve(__dirname, "../../src/pages/ETSPage.tsx"), "utf8");
  assert.doesNotMatch(source, /rf_ets_orders|rf_team_proposals/);
  assert.match(source, /La richiesta non è stata inviata e i dati non sono stati salvati/);
  assert.match(source, /La proposta non è stata inviata e i dati non sono stati salvati/);
});
