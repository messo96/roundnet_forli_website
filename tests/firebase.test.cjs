const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("Firestore rules deny unknown collections and verify the admin identity", () => {
  const rules = read("firestore.rules");
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /request\.auth\.token\.email == 'rdnforli@gmail\.com'/);
  assert.match(rules, /match \/\{document=\*\*\}[\s\S]*allow read, write: if false/);
});

test("Spark-only frontend has no Cloud Functions dependency or deploy target", () => {
  const firebase = JSON.parse(read("firebase.json"));
  const api = read("src/utils/newsletterApi.ts");
  assert.equal(firebase.functions, undefined);
  assert.equal(firebase.emulators.functions, undefined);
  assert.doesNotMatch(api, /firebase\/functions|httpsCallable|getFunctions/);
  assert.match(api, /signInAnonymously/);
  assert.match(api, /runTransaction/);
});

test("Public ETS submissions are limited and private records stay admin-only", () => {
  const rules = read("firestore.rules");
  assert.match(rules, /request\.auth\.token\.firebase\.sign_in_provider == 'anonymous'/);
  assert.match(rules, /duration\.value\(1, 'm'\)/);
  assert.match(rules, /match \/teamShirtProposals\/\{proposalId\}[\s\S]*allow read: if isAdmin\(\)/);
  assert.match(rules, /match \/etsOrders\/\{orderId\}[\s\S]*allow read: if isAdmin\(\)/);
  assert.match(rules, /data\.consent == true/);
  assert.match(rules, /data\.quantity >= 1/);
  assert.match(rules, /isOrderableItem\(data\)/);
});

test("Only approved, orderable listings are public and have a matching query index", () => {
  const rules = read("firestore.rules");
  const indexes = JSON.parse(read("firestore.indexes.json"));
  assert.match(
    rules,
    /match \/teamShirtListings\/\{listingId\}[\s\S]*resource\.data\.status == 'approved' && resource\.data\.orderable == true/,
  );
  assert.ok(indexes.indexes.some((index) => (
    index.collectionGroup === "teamShirtListings"
    && index.fields.some((field) => field.fieldPath === "status")
    && index.fields.some((field) => field.fieldPath === "orderable")
  )));
});

test("Proposal photos remain bounded and excluded from Firestore indexes", () => {
  const rules = read("firestore.rules");
  const indexes = JSON.parse(read("firestore.indexes.json"));
  assert.match(rules, /value\.size\(\) <= 245783/);
  assert.match(rules, /data\.photos\.size\(\) <= 3/);
  for (const collectionGroup of ["teamShirtProposals", "teamShirtListings"]) {
    assert.ok(indexes.fieldOverrides.some((override) => (
      override.collectionGroup === collectionGroup
      && override.fieldPath === "photos"
      && override.indexes.length === 0
    )), `${collectionGroup}.photos is not indexed`);
  }
});

test("Offline ETS preview never persists order or proposal contact data", () => {
  const source = read("src/pages/ETSPage.tsx");
  assert.doesNotMatch(source, /rf_ets_orders|rf_team_proposals/);
  assert.match(source, /La richiesta non è stata inviata e i dati non sono stati salvati/);
  assert.match(source, /La proposta non è stata inviata e i dati non sono stati salvati/);
});
