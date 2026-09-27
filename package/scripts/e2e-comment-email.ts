/**
 * Temporary E2E verification for blog comment notification emails.
 * Phases:
 *   users    - list users in the database
 *   run      - create sessions, post comment + reply, print results
 *   resend   - list recent emails from the Resend API
 *   cleanup  - remove test comments/sessions/user created by `run`
 */
import { prisma } from "../../src/lib/prisma";

const TEST_MARKER = "[comment-email-e2e]";
const BASE_URL = process.env.E2E_BASE_URL || "http://localhost:3000";

async function listUsers() {
  const users = await prisma.user.findMany({
    select: { email: true, id: true, name: true, role: true },
  });
  console.log(JSON.stringify(users, null, 2));
}

/**
 * better-auth signs the session cookie with HMAC-SHA256 (via better-call):
 *   signed = encodeURIComponent(`${token}.${base64(hmacSha256(token, secret))}`)
 * The raw token is what's stored in the DB and looked up by getSession.
 */
async function signSessionCookie(
  token: string,
  secret: string,
): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(token),
  );
  const base64Signature = btoa(
    String.fromCharCode(...new Uint8Array(signature)),
  );
  return encodeURIComponent(`${token}.${base64Signature}`);
}

async function createSessionFor(userId: string) {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET is required");

  const token = `e2e_${crypto.randomUUID().replace(/-/g, "")}`;
  await prisma.session.create({
    data: {
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      id: `e2e_ses_${crypto.randomUUID().replace(/-/g, "")}`,
      token,
      userId,
    },
  });
  return signSessionCookie(token, secret);
}

async function postComment(
  cookie: string,
  body: { content: string; parentId?: string; slug: string },
) {
  const response = await fetch(`${BASE_URL}/api/comments`, {
    body: JSON.stringify(body),
    headers: {
      "Content-Type": "application/json",
      Cookie: `drakaniia-auth.session_token=${cookie}`,
    },
    method: "POST",
  });
  const payload = await response.json().catch(() => null);
  return { payload, status: response.status };
}

async function run() {
  const slug = "asean-p2a-hackathon-and-ai-sports-mastercup";

  const owner = await prisma.user.findFirst({
    orderBy: { createdAt: "asc" },
    select: { email: true, id: true, name: true },
  });
  if (!owner) throw new Error("No users in database");

  // Temporary second user acts as the replier, so the reply notification
  // goes to the owner's REAL inbox (true delivery test).
  const replier = await prisma.user.create({
    data: {
      email: "e2e-replier@example.com",
      id: `e2e_user_${crypto.randomUUID().replace(/-/g, "")}`,
      name: `${TEST_MARKER} Replier`,
    },
    select: { email: true, id: true, name: true },
  });

  console.log("Owner (parent author):", owner.name, owner.email);
  console.log("Replier (temp user):", replier.name, replier.email);

  const ownerToken = await createSessionFor(owner.id);
  const replierToken = await createSessionFor(replier.id);

  // 1) Owner posts a top-level comment -> 1 admin email
  const ownerComment = await postComment(ownerToken, {
    content: `${TEST_MARKER} top-level comment by owner`,
    slug,
  });
  console.log("\n[1] Owner top-level comment:", ownerComment.status);
  if (ownerComment.status !== 200) {
    console.log(JSON.stringify(ownerComment.payload));
    throw new Error("Owner comment failed");
  }
  const parentId = (ownerComment.payload as { id: string }).id;

  // 2) Temp user replies -> admin email + reply email to owner's real inbox
  const reply = await postComment(replierToken, {
    content: `${TEST_MARKER} reply by temp user`,
    parentId,
    slug,
  });
  console.log("[2] Replier reply:", reply.status);
  if (reply.status !== 200) {
    console.log(JSON.stringify(reply.payload));
    throw new Error("Reply comment failed");
  }
  const replyId = (reply.payload as { id: string }).id;

  // 3) Owner replies to their OWN comment -> admin email only
  const selfReply = await postComment(ownerToken, {
    content: `${TEST_MARKER} self-reply by owner`,
    parentId,
    slug,
  });
  console.log("[3] Owner self-reply:", selfReply.status);
  if (selfReply.status !== 200) {
    console.log(JSON.stringify(selfReply.payload));
    throw new Error("Self-reply comment failed");
  }
  const selfReplyId = (selfReply.payload as { id: string }).id;

  // 4) Unauthenticated post must still be rejected
  const unauthorized = await fetch(`${BASE_URL}/api/comments`, {
    body: JSON.stringify({ content: "nope", slug }),
    headers: { "Content-Type": "application/json" },
    method: "POST",
  });
  console.log("[4] Unauthenticated post status:", unauthorized.status);

  console.log(
    `\nExpected Resend emails: 1 (top-level) + 2 (reply) + 1 (self-reply) = 4`,
  );
  console.log(
    `Cleanup ids: comments=${JSON.stringify([parentId, replyId, selfReplyId])} replierUserId=${replier.id}`,
  );
}

async function listResendEmails() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY missing");
  const response = await fetch("https://api.resend.com/emails", {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  const payload = (await response.json()) as {
    data?: Array<{
      created_at: string;
      from: string;
      id: string;
      last_event: string;
      subject: string;
      to: string[];
    }>;
    message?: string;
  };
  if (!response.ok) {
    console.log("Resend API error:", response.status, payload.message);
    return;
  }
  const recent = (payload.data ?? [])
    .filter((email) => Date.parse(email.created_at) > Date.now() - 15 * 60_000)
    .map((email) => ({
      created_at: email.created_at,
      from: email.from,
      last_event: email.last_event,
      subject: email.subject,
      to: email.to,
    }));
  console.log(`Resend emails in the last 15 minutes: ${recent.length}`);
  console.log(JSON.stringify(recent, null, 2));
}

async function cleanup() {
  const comments = await prisma.comment.findMany({
    where: { content: { startsWith: TEST_MARKER } },
    select: { id: true },
  });
  if (comments.length > 0) {
    await prisma.commentLike.deleteMany({
      where: { commentId: { in: comments.map((c) => c.id) } },
    });
    await prisma.comment.deleteMany({
      where: { id: { in: comments.map((c) => c.id) } },
    });
    console.log(`Deleted ${comments.length} test comments`);
  }

  const sessions = await prisma.session.deleteMany({
    where: { token: { startsWith: "e2e_" } },
  });
  console.log(`Deleted ${sessions.count} test sessions`);

  const users = await prisma.user.deleteMany({
    where: { name: { startsWith: TEST_MARKER } },
  });
  console.log(`Deleted ${users.count} test users`);
}

const phase = process.argv[2];
const phases: Record<string, () => Promise<void>> = {
  cleanup,
  listUsers,
  resend: listResendEmails,
  run,
  users: listUsers,
};

const selected = phase ? phases[phase] : undefined;
if (!selected) {
  console.error(
    "Usage: bun scripts/e2e-comment-email.ts users|run|resend|cleanup",
  );
  process.exit(1);
}

selected()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
