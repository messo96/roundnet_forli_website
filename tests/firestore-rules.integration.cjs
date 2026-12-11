const assert = require("node:assert/strict");
const {
  initializeApp,
  deleteApp,
} = require("firebase/app");
const {
  connectAuthEmulator,
  getAuth,
  signInAnonymously,
} = require("firebase/auth");
const {
  collection,
  connectFirestoreEmulator,
  doc,
  getDocs,
  getFirestore,
  query,
  runTransaction,
  serverTimestamp,
  where,
} = require("firebase/firestore");

async function submitProposal(db, uid, proposalId) {
  const proposalRef = doc(db, "teamShirtProposals", proposalId);
  const limitRef = doc(db, "publicAbuseLimits", uid);

  await runTransaction(db, async (transaction) => {
    const limitSnapshot = await transaction.get(limitRef);
    const limit = limitSnapshot.exists() ? limitSnapshot.data() : {};

    transaction.set(proposalRef, {
      teamName: "Test team",
      description: "Test proposal",
      contactEmail: "team@example.com",
      variants: ["M"],
      priceLabel: "",
      photos: [],
      status: "pending",
      orderable: false,
      ownerUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    transaction.set(limitRef, {
      lastOrderAt: limit.lastOrderAt ?? null,
      lastProposalAt: serverTimestamp(),
    });
  });
}

async function main() {
  const projectId = "demo-roundnet-ets";
  const app = initializeApp({
    apiKey: "fake-api-key",
    authDomain: "localhost",
    projectId,
    appId: "1:123:web:rules-test",
  }, `firestore-rules-${Date.now()}`);

  try {
    const auth = getAuth(app);
    connectAuthEmulator(auth, "http://127.0.0.1:9099");
    const { user } = await signInAnonymously(auth);

    const db = getFirestore(app);
    connectFirestoreEmulator(db, "127.0.0.1", 8080);

    await submitProposal(db, user.uid, "valid-proposal");

    await assert.rejects(
      getDocs(collection(db, "teamShirtProposals")),
      /permission-denied/,
      "anonymous users must not read private proposals",
    );
    await assert.rejects(
      submitProposal(db, user.uid, "rate-limited-proposal"),
      /permission-denied/,
      "an anonymous user must not submit another proposal within the cooldown",
    );

    const listings = await getDocs(query(
      collection(db, "teamShirtListings"),
      where("status", "==", "approved"),
      where("orderable", "==", true),
    ));
    assert.equal(listings.size, 0);

    const products = await getDocs(query(
      collection(db, "etsProducts"),
      where("active", "==", true),
    ));
    assert.equal(products.size, 0);
    console.log("Firestore emulator rules passed: submission, privacy, cooldown, and public catalog queries.");
  } finally {
    await deleteApp(app);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
