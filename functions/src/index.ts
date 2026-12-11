import { createHash } from "node:crypto";
import { google } from "googleapis";
import * as admin from "firebase-admin";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";

admin.initializeApp();
const db = admin.firestore();

const gmailClientId = defineSecret("GMAIL_CLIENT_ID");
const gmailClientSecret = defineSecret("GMAIL_CLIENT_SECRET");
const gmailRefreshToken = defineSecret("GMAIL_REFRESH_TOKEN");

type NewsletterPost = {
  id: string;
  title: string;
  publishedAt?: string;
  author?: string;
  tag?: string;
  content: string;
  media?: unknown[];
};

type EventItem = {
  id: string;
  title: string;
  date: string;
  category: string;
  description: string;
  [key: string]: unknown;
};

const ALLOWED_ADMIN_EMAIL = "rdnforli@gmail.com";

function requireAdmin(request: any): void {
  const email = String(request.auth?.token?.email ?? "").trim().toLowerCase();
  const emailVerified = request.auth?.token?.email_verified === true;
  if (!request.auth || !emailVerified || email !== ALLOWED_ADMIN_EMAIL) {
    throw new HttpsError(
      "permission-denied",
      "Admin access restricted to rdnforli@gmail.com.",
    );
  }
}

function normalizeEmail(value: unknown): string {
  const email = String(value ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpsError("invalid-argument", "Valid email required.");
  }
  return email;
}

export const subscribeNewsletter = onCall(async (request) => {
  const email = normalizeEmail(request.data?.email);
  const source = String(request.data?.source ?? "home").slice(0, 30);
  const docId = createHash("sha256").update(email).digest("hex");
  const subscriberRef = db.collection("subscribers").doc(docId);
  await db.runTransaction(async (transaction) => {
    const existing = await transaction.get(subscriberRef);
    if (existing.exists && existing.data()?.active === true) {
      transaction.set(subscriberRef, {
        email,
        source,
        unsubscribedAt: admin.firestore.FieldValue.delete(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
      return;
    }
    transaction.set(subscriberRef, {
      email,
      source,
      active: true,
      subscribedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
  });
  return { ok: true };
});

export const createAdminPost = onCall(async (request) => {
  requireAdmin(request);
  const post = request.data?.post as NewsletterPost | undefined;
  if (!post?.id || !post.title?.trim() || !post.content?.trim()) {
    throw new HttpsError("invalid-argument", "Post title and content required.");
  }
  const postRef = db.collection("posts").doc(post.id);
  await db.runTransaction(async (transaction) => {
    if ((await transaction.get(postRef)).exists) {
      throw new HttpsError("already-exists", "Post already exists.");
    }
    transaction.create(postRef, {
      ...post,
      title: post.title.trim(),
      content: post.content.trim(),
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });
  return { ok: true };
});

export const updateAdminPost = onCall(async (request) => {
  requireAdmin(request);
  const post = request.data?.post as NewsletterPost | undefined;
  if (!post?.id) throw new HttpsError("invalid-argument", "Post id required.");
  const postRef = db.collection("posts").doc(post.id);
  await db.runTransaction(async (transaction) => {
    if (!(await transaction.get(postRef)).exists) {
      throw new HttpsError("not-found", "Post not found.");
    }
    transaction.set(postRef, {
      ...post,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
  });
  return { ok: true };
});

export const deleteAdminPost = onCall(async (request) => {
  requireAdmin(request);
  const postId = String(request.data?.postId ?? "");
  if (!postId) throw new HttpsError("invalid-argument", "Post id required.");
  await db.collection("posts").doc(postId).delete();
  return { ok: true };
});

export const createAdminEvent = onCall(async (request) => {
  requireAdmin(request);
  const event = request.data?.event as EventItem | undefined;
  if (!event?.id || !event.title?.trim() || !event.date || !event.description?.trim()) {
    throw new HttpsError("invalid-argument", "Event title, date and description required.");
  }
  const eventRef = db.collection("events").doc(event.id);
  await db.runTransaction(async (transaction) => {
    if ((await transaction.get(eventRef)).exists) {
      throw new HttpsError("already-exists", "Event already exists.");
    }
    transaction.create(eventRef, {
      ...event,
      title: event.title.trim(),
      description: event.description.trim(),
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });
  return { ok: true };
});

export const updateAdminEvent = onCall(async (request) => {
  requireAdmin(request);
  const event = request.data?.event as EventItem | undefined;
  if (!event?.id || !event.title?.trim() || !event.date || !event.description?.trim()) {
    throw new HttpsError("invalid-argument", "Event id, title, date and description required.");
  }
  const eventRef = db.collection("events").doc(event.id);
  await db.runTransaction(async (transaction) => {
    if (!(await transaction.get(eventRef)).exists) {
      throw new HttpsError("not-found", "Event not found.");
    }
    transaction.set(eventRef, {
      ...event,
      title: event.title.trim(),
      description: event.description.trim(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
  });
  return { ok: true };
});

export const deleteAdminEvent = onCall(async (request) => {
  requireAdmin(request);
  const eventId = String(request.data?.eventId ?? "");
  if (!eventId) throw new HttpsError("invalid-argument", "Event id required.");
  await db.collection("events").doc(eventId).delete();
  return { ok: true };
});

export const listAdminSubscribers = onCall(async (request) => {
  requireAdmin(request);
  const snapshot = await db.collection("subscribers")
    .where("active", "==", true)
    .get();
  return {
    subscribers: snapshot.docs.map((subscriber) => {
      const data = subscriber.data();
      const subscribedAt = data.subscribedAt?.toDate?.();
      return {
        id: subscriber.id,
        email: String(data.email ?? ""),
        source: String(data.source ?? "home"),
        subscribedAt: subscribedAt?.toISOString() ?? new Date(0).toISOString(),
      };
    }).filter((subscriber) => subscriber.email),
  };
});

export const deleteAdminSubscriber = onCall(async (request) => {
  requireAdmin(request);
  const subscriberId = String(request.data?.subscriberId ?? "");
  if (!subscriberId) throw new HttpsError("invalid-argument", "Subscriber id required.");
  await db.collection("subscribers").doc(subscriberId).delete();
  return { ok: true };
});

function boundedText(value: unknown, max: number, field: string, required = false): string {
  const text = String(value ?? "").trim();
  if (required && !text) throw new HttpsError("invalid-argument", `${field} required.`);
  if (text.length > max) throw new HttpsError("invalid-argument", `${field} is too long.`);
  return text;
}

function boundedVariants(value: unknown): string[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new HttpsError("invalid-argument", "Variants must be an array.");
  return value.slice(0, 20).map((variant) => boundedText(variant, 50, "Variant", true));
}

async function publicAntiAbuse(request: any, kind: string): Promise<void> {
  const source = String(request.rawRequest?.ip ?? request.rawRequest?.headers?.["x-forwarded-for"] ?? "unknown");
  const key = createHash("sha256").update(`${kind}:${source}`).digest("hex").slice(0, 40);
  const ref = db.collection("publicAbuseLimits").doc(key);
  await db.runTransaction(async (transaction) => {
    const snap = await transaction.get(ref);
    const data = snap.data();
    const windowStart = data?.windowStart?.toMillis?.() ?? 0;
    const now = Date.now();
    const count = windowStart && now - windowStart < 60_000 ? Number(data?.count ?? 0) + 1 : 1;
    if (count > 5) {
      throw new HttpsError("resource-exhausted", "Too many submissions. Try again later.");
    }
    transaction.set(ref, {
      kind,
      count,
      windowStart: windowStart && now - windowStart < 60_000
        ? data?.windowStart
        : admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
  });
}

export const listPublicETSProducts = onCall(async () => {
  const snapshot = await db.collection("etsProducts").where("active", "==", true).get();
  const products = snapshot.docs.map((doc) => {
    const data = doc.data();
    const createdAt = data.createdAt?.toDate?.();
    const updatedAt = data.updatedAt?.toDate?.();
    return {
      id: doc.id,
      name: String(data.name ?? ""),
      description: String(data.description ?? ""),
      variants: Array.isArray(data.variants) ? data.variants.slice(0, 20) : [],
      priceLabel: typeof data.priceLabel === "string" ? data.priceLabel : undefined,
      active: data.active === true,
      createdAt: createdAt?.toISOString() ?? new Date(0).toISOString(),
      updatedAt: updatedAt?.toISOString() ?? new Date(0).toISOString(),
    };
  });
  return { products };
});

export const listAdminETSProducts = onCall(async (request) => {
  requireAdmin(request);
  const snapshot = await db.collection("etsProducts").orderBy("createdAt", "desc").get();
  const products = snapshot.docs.map((doc) => {
    const data = doc.data();
    const createdAt = data.createdAt?.toDate?.();
    const updatedAt = data.updatedAt?.toDate?.();
    return {
      id: doc.id,
      name: String(data.name ?? ""),
      description: String(data.description ?? ""),
      variants: Array.isArray(data.variants) ? data.variants.slice(0, 20) : [],
      priceLabel: typeof data.priceLabel === "string" ? data.priceLabel : undefined,
      active: data.active === true,
      createdAt: createdAt?.toISOString() ?? new Date(0).toISOString(),
      updatedAt: updatedAt?.toISOString() ?? new Date(0).toISOString(),
    };
  });
  return { products };
});

export const createETSProduct = onCall(async (request) => {
  requireAdmin(request);
  const product = request.data?.product as any;
  const id = boundedText(product?.id, 100, "Product id", true);
  const name = boundedText(product?.name, 100, "Product name", true);
  const description = boundedText(product?.description, 1000, "Description", true);
  const ref = db.collection("etsProducts").doc(id);
  await ref.create({
    name,
    description,
    variants: boundedVariants(product?.variants),
    priceLabel: boundedText(product?.priceLabel, 100, "Price"),
    active: product?.active === true,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  return { ok: true };
});

export const updateETSProduct = onCall(async (request) => {
  requireAdmin(request);
  const product = request.data?.product as any;
  const id = boundedText(product?.id, 100, "Product id", true);
  await db.collection("etsProducts").doc(id).set({
    name: boundedText(product?.name, 100, "Product name", true),
    description: boundedText(product?.description, 1000, "Description", true),
    variants: boundedVariants(product?.variants),
    priceLabel: boundedText(product?.priceLabel, 100, "Price"),
    active: product?.active === true,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });
  return { ok: true };
});

export const deleteETSProduct = onCall(async (request) => {
  requireAdmin(request);
  const id = boundedText(request.data?.productId, 100, "Product id", true);
  await db.collection("etsProducts").doc(id).delete();
  return { ok: true };
});

export const submitTeamShirtProposal = onCall(async (request) => {
  await publicAntiAbuse(request, "proposal");
  const proposal = request.data?.proposal as any;
  const teamName = boundedText(proposal?.teamName, 80, "Team name", true);
  const description = boundedText(proposal?.description, 1000, "Description", true);
  const contactEmail = normalizeEmail(proposal?.contactEmail);
  await db.collection("teamShirtProposals").add({
    teamName,
    description,
    contactEmail,
    variants: boundedVariants(proposal?.variants),
    priceLabel: boundedText(proposal?.priceLabel, 100, "Price"),
    status: "pending",
    orderable: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  return { ok: true };
});

export const listAdminTeamProposals = onCall(async (request) => {
  requireAdmin(request);
  const snapshot = await db.collection("teamShirtProposals").orderBy("createdAt", "desc").get();
  const proposals = snapshot.docs.map((doc) => {
    const data = doc.data();
    const createdAt = data.createdAt?.toDate?.();
    const updatedAt = data.updatedAt?.toDate?.();
    return {
      id: doc.id,
      teamName: String(data.teamName ?? ""),
      description: String(data.description ?? ""),
      contactEmail: String(data.contactEmail ?? ""),
      variants: Array.isArray(data.variants) ? data.variants : [],
      priceLabel: typeof data.priceLabel === "string" ? data.priceLabel : undefined,
      status: data.status === "approved" || data.status === "rejected" ? data.status : "pending",
      orderable: data.orderable === true,
      createdAt: createdAt?.toISOString() ?? new Date(0).toISOString(),
      updatedAt: updatedAt?.toISOString() ?? new Date(0).toISOString(),
    };
  });
  return { proposals };
});

export const updateTeamShirtProposal = onCall(async (request) => {
  requireAdmin(request);
  const proposal = request.data?.proposal as any;
  const id = boundedText(proposal?.id, 100, "Proposal id", true);
  const status = proposal?.status;
  if (status !== "pending" && status !== "approved" && status !== "rejected") {
    throw new HttpsError("invalid-argument", "Invalid proposal status.");
  }
  const ref = db.collection("teamShirtProposals").doc(id);
  await db.runTransaction(async (transaction) => {
    const existing = await transaction.get(ref);
    if (!existing.exists) throw new HttpsError("not-found", "Proposal not found.");
    const data = existing.data();
    const isOrderable = status === "approved" && proposal.orderable === true;
    const updated = {
      teamName: boundedText(proposal.teamName ?? data?.teamName, 80, "Team name", true),
      description: boundedText(proposal.description ?? data?.description, 1000, "Description", true),
      variants: boundedVariants(proposal.variants ?? data?.variants),
      priceLabel: boundedText(proposal.priceLabel ?? data?.priceLabel, 100, "Price"),
      status,
      orderable: isOrderable,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    transaction.set(ref, updated, { merge: true });
    const listingRef = db.collection("teamShirtListings").doc(id);
    if (isOrderable) {
      transaction.set(listingRef, {
        id,
        teamName: updated.teamName,
        description: updated.description,
        variants: updated.variants,
        priceLabel: updated.priceLabel || null,
        status: "approved",
        orderable: true,
        createdAt: data?.createdAt ?? admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    } else {
      transaction.delete(listingRef);
    }
  });
  return { ok: true };
});

export const submitETSOrder = onCall(async (request) => {
  await publicAntiAbuse(request, "order");
  const order = request.data?.order as any;
  if (order?.consent !== true) throw new HttpsError("invalid-argument", "Consent required.");
  const quantity = Number(order?.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    throw new HttpsError("invalid-argument", "Quantity must be from 1 to 20.");
  }
  const kind = order?.kind;
  if (kind !== "club" && kind !== "team") throw new HttpsError("invalid-argument", "Invalid order type.");
  const itemId = boundedText(order?.itemId, 100, "Item id", true);
  const itemRef = kind === "club"
    ? db.collection("etsProducts").doc(itemId)
    : db.collection("teamShirtListings").doc(itemId);
  const itemSnapshot = await itemRef.get();
  const item = itemSnapshot.data();
  const isOrderable = kind === "club"
    ? itemSnapshot.exists && item?.active === true
    : itemSnapshot.exists && item?.status === "approved" && item?.orderable === true;
  if (!isOrderable || !item) {
    throw new HttpsError("failed-precondition", "This item is not available for orders.");
  }
  const variants = boundedVariants(item.variants);
  const variant = boundedText(order?.variant, 50, "Variant");
  if ((variants.length > 0 && !variants.includes(variant)) || (variants.length === 0 && variant)) {
    throw new HttpsError("invalid-argument", "Choose an available variant.");
  }
  await db.collection("etsOrders").add({
    kind,
    itemId,
    itemName: boundedText(kind === "club" ? item.name : item.teamName, 100, "Item name", true),
    name: boundedText(order?.name, 100, "Name", true),
    email: normalizeEmail(order?.email),
    variant,
    quantity,
    note: boundedText(order?.note, 500, "Note"),
    consent: true,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  return { ok: true };
});

export const listAdminETSOrders = onCall(async (request) => {
  requireAdmin(request);
  const snapshot = await db.collection("etsOrders").orderBy("createdAt", "desc").get();
  const orders = snapshot.docs.map((doc) => {
    const data = doc.data();
    const createdAt = data.createdAt?.toDate?.();
    return {
      id: doc.id,
      kind: data.kind === "team" ? "team" : "club",
      itemId: String(data.itemId ?? ""),
      itemName: String(data.itemName ?? ""),
      name: String(data.name ?? ""),
      email: String(data.email ?? ""),
      variant: String(data.variant ?? ""),
      quantity: Number(data.quantity ?? 1),
      note: typeof data.note === "string" ? data.note : undefined,
      consent: data.consent === true,
      createdAt: createdAt?.toISOString() ?? new Date(0).toISOString(),
    };
  });
  return { orders };
});

function escapeMimeHeader(value: string): string {
  return value.replace(/[\r\n]/g, " ").slice(0, 200);
}

async function sendGmail(params: {
  recipient: string;
  post: NewsletterPost;
  secrets: {
    clientId: string;
    clientSecret: string;
    refreshToken: string;
  };
}) {
  const oauth = new google.auth.OAuth2(
    params.secrets.clientId,
    params.secrets.clientSecret,
  );
  oauth.setCredentials({ refresh_token: params.secrets.refreshToken });
  const gmail = google.gmail({ version: "v1", auth: oauth });
  const subject = escapeMimeHeader(params.post.title);
  const body = `${params.post.author || "Redazione Roundnet Forlì"}\n\n${params.post.content}\n\nRoundnet Forlì`;
  const mime = [
    `From: ${process.env.GMAIL_FROM || "rdnforli@gmail.com"}`,
    `To: ${params.recipient}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "",
    body,
  ].join("\r\n");
  const raw = Buffer.from(mime).toString("base64url");
  await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw },
  });
}

export const sendAdminNewsletter = onCall(
  {
    secrets: [gmailClientId, gmailClientSecret, gmailRefreshToken],
  },
  async (request) => {
    requireAdmin(request);
    const post = request.data?.post as NewsletterPost | undefined;
    if (!post?.id || !post.title?.trim() || !post.content?.trim()) {
      throw new HttpsError("invalid-argument", "Post title and content required.");
    }

    const jobRef = db.collection("newsletterJobs").doc(post.id);
    let claimed = false;
    await db.runTransaction(async (transaction) => {
      const existing = await transaction.get(jobRef);
      if (existing.exists) return;
      transaction.set(jobRef, {
        status: "queued",
        postId: post.id,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      claimed = true;
    });
    if (!claimed) return { ok: true, alreadySent: true };

    const subscribers = await db.collection("subscribers")
      .where("active", "==", true)
      .get();
    let sent = 0;
    let failed = 0;
    const dryRun = (process.env.DRY_RUN_EMAIL || "true").toLowerCase() === "true";

    await jobRef.set({ status: "sending" }, { merge: true });
    for (const subscriber of subscribers.docs) {
      const email = String(subscriber.data().email ?? "");
      if (!email) continue;
      const recipientRef = jobRef.collection("recipients").doc(subscriber.id);
      try {
        if (!dryRun) {
          await sendGmail({
            recipient: email,
            post,
            secrets: {
              clientId: gmailClientId.value(),
              clientSecret: gmailClientSecret.value(),
              refreshToken: gmailRefreshToken.value(),
            },
          });
        }
        sent += 1;
        await recipientRef.set({
          status: dryRun ? "dry-run" : "sent",
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      } catch (error) {
        failed += 1;
        await recipientRef.set({
          status: "failed",
          error: String(error).slice(0, 500),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
    }
    await jobRef.set({
      status: "completed",
      sent,
      failed,
      dryRun,
      completedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    return { ok: true, sent, failed, dryRun };
  },
);
