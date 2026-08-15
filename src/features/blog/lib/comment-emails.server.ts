import { escape } from "html-escaper";

// Sender must match an email verified in the Brevo dashboard (single-sender
// verification — no custom domain required). Override via EMAIL_FROM if you
// later verify a different address.
const COMMENT_NOTIFICATION_FROM =
  process.env.EMAIL_FROM ?? "Portfolio Blog <alistairybaez574@gmail.com>";

export type CommentEmailPayload = {
  from: string;
  html: string;
  replyTo?: string;
  subject: string;
  to: string;
};

export type CommentEmailClient = {
  emails: {
    send(
      payload: CommentEmailPayload,
    ): Promise<{ data?: unknown; error?: { message: string } | null }>;
  };
};

export type CommentNotificationInput = {
  adminEmail: string;
  commentContent: string;
  commenter: { email: string; id: string; name: string };
  emailClient: CommentEmailClient;
  parentAuthor: { email: string; id: string; name: string } | null;
  postSlug: string;
  postTitle: string;
  postUrl: string;
};

export async function sendCommentNotificationEmails(
  input: CommentNotificationInput,
): Promise<void> {
  const {
    adminEmail,
    commentContent,
    commenter,
    emailClient,
    parentAuthor,
    postTitle,
    postUrl,
  } = input;

  const safeCommenterEmail = escape(commenter.email);
  const safeCommenterName = escape(commenter.name);
  const safeCommentContent = escape(commentContent);
  const safePostTitle = escape(postTitle);
  const safePostUrl = escape(postUrl);

  const replyContextLine = parentAuthor
    ? `<p><strong>In reply to:</strong> ${escape(parentAuthor.name)}</p>`
    : "";

  const payloads: CommentEmailPayload[] = [
    {
      from: COMMENT_NOTIFICATION_FROM,
      html: `
      <h2>New Comment on "${safePostTitle}"</h2>
      <p><strong>From:</strong> ${safeCommenterName} (${safeCommenterEmail})</p>
      ${replyContextLine}
      <p><strong>Post:</strong> <a href="${safePostUrl}">${safePostTitle}</a></p>
      <p><strong>Comment:</strong></p>
      <p style="white-space: pre-wrap;">${safeCommentContent}</p>
    `,
      replyTo: commenter.email,
      subject: `New comment on "${postTitle}"`,
      to: adminEmail,
    },
  ];

  if (parentAuthor && parentAuthor.id !== commenter.id) {
    payloads.push({
      from: COMMENT_NOTIFICATION_FROM,
      html: `
        <h2>New Reply to Your Comment</h2>
        <p>${safeCommenterName} replied to your comment on "${safePostTitle}":</p>
        <p style="white-space: pre-wrap;">${safeCommentContent}</p>
        <p><a href="${safePostUrl}">View the discussion</a></p>
      `,
      subject: `New reply to your comment on "${postTitle}"`,
      to: parentAuthor.email,
    });
  }

  for (const payload of payloads) {
    try {
      const { error } = await emailClient.emails.send(payload);
      if (error) {
        console.error(
          "Failed to send comment notification email:",
          error.message,
        );
      }
    } catch (error) {
      console.error("Failed to send comment notification email:", error);
    }
  }
}
