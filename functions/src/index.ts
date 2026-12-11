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
