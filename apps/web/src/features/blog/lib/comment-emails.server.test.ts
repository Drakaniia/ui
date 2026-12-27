import { describe, expect, spyOn, test } from "bun:test";
import { sendCommentNotificationEmails } from "./comment-emails.server";

type SentEmail = {
  from: string;
  html: string;
  replyTo?: string;
  subject: string;
  to: string;
};

function createEmailClient(
  result?: { error?: { message: string } | null } | { throws: Error },
) {
  const sentEmails: SentEmail[] = [];

  const emailClient = {
    emails: {
      send: async (payload: SentEmail) => {
        sentEmails.push(payload);
        if (result && "throws" in result) {
          throw result.throws;
        }
        return {
          data: { id: "email_123" },
          error: result?.error ?? null,
        };
      },
    },
  };

  return { emailClient, sentEmails };
}

const baseInput = {
  adminEmail: "admin@example.com",
  commentContent: "Great article!",
  commenter: { email: "alice@example.com", id: "user_1", name: "Alice" },
  postSlug: "my-post",
  postTitle: "My Post",
  postUrl: "https://alistair.runs-on.dev/blog/post/my-post",
};

describe("sendCommentNotificationEmails", () => {
  test("sends a single admin notification for a top-level comment", async () => {
    const { emailClient, sentEmails } = createEmailClient();

    await sendCommentNotificationEmails({
      ...baseInput,
      emailClient,
      parentAuthor: null,
    });

    expect(sentEmails).toHaveLength(1);
    const email = sentEmails[0]!;
    expect(email.to).toBe("admin@example.com");
    expect(email.from).toContain("alistairybaez574@gmail.com");
    expect(email.subject).toBe('New comment on "My Post"');
    expect(email.html).toContain("Great article!");
    expect(email.html).toContain(
      "https://alistair.runs-on.dev/blog/post/my-post",
    );
    expect(email.replyTo).toBe("alice@example.com");
  });

  test("escapes HTML in user-provided strings", async () => {
    const { emailClient, sentEmails } = createEmailClient();

    await sendCommentNotificationEmails({
      ...baseInput,
      commentContent: '<script>alert("xss")</script> & more',
      commenter: {
        email: "mallory@example.com",
        id: "user_2",
        name: 'Mallory <img src=x onerror="steal()">',
      },
      emailClient,
      parentAuthor: null,
      postTitle: 'Post "With" <Quotes>',
    });

    expect(sentEmails).toHaveLength(1);
    const email = sentEmails[0]!;
    const html = email.html;
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img src=x");
    expect(html).toContain(
      "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; more",
    );
    expect(html).toContain(
      "Mallory &lt;img src=x onerror=&quot;steal()&quot;&gt;",
    );
    expect(email.subject).toContain('Post "With" <Quotes>');
  });

  test("sends admin and parent-author notifications for a reply", async () => {
    const { emailClient, sentEmails } = createEmailClient();

    await sendCommentNotificationEmails({
      ...baseInput,
      emailClient,
      parentAuthor: { email: "bob@example.com", id: "user_9", name: "Bob" },
    });

    expect(sentEmails).toHaveLength(2);

    const adminNotification = sentEmails.find(
      (email) => email.to === "admin@example.com",
    );
    const replyNotification = sentEmails.find(
      (email) => email.to === "bob@example.com",
    );

    expect(adminNotification).toBeDefined();
    expect(adminNotification!.html).toContain("Bob");

    expect(replyNotification).toBeDefined();
    expect(replyNotification!.from).toContain("alistairybaez574@gmail.com");
    expect(replyNotification!.subject).toBe(
      'New reply to your comment on "My Post"',
    );
    expect(replyNotification!.html).toContain("Alice");
    expect(replyNotification!.html).toContain("Great article!");
    expect(replyNotification!.html).toContain(
      "https://alistair.runs-on.dev/blog/post/my-post",
    );
    expect(replyNotification!.replyTo).toBeUndefined();
  });

  test("sends only the admin notification when replying to your own comment", async () => {
    const { emailClient, sentEmails } = createEmailClient();

    await sendCommentNotificationEmails({
      ...baseInput,
      emailClient,
      parentAuthor: {
        email: "alice@example.com",
        id: "user_1",
        name: "Alice",
      },
    });

    expect(sentEmails).toHaveLength(1);
    expect(sentEmails[0]!.to).toBe("admin@example.com");
  });

  test("resolves and logs when the email client returns an error", async () => {
    const consoleErrorSpy = spyOn(console, "error").mockImplementation(
      () => {},
    );
    const { emailClient, sentEmails } = createEmailClient({
      error: { message: "resend rejected the email" },
    });

    await expect(
      sendCommentNotificationEmails({
        ...baseInput,
        emailClient,
        parentAuthor: { email: "bob@example.com", id: "user_9", name: "Bob" },
      }),
    ).resolves.toBeUndefined();

    expect(sentEmails).toHaveLength(2);
    expect(consoleErrorSpy).toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });

  test("resolves and logs when the email client throws", async () => {
    const consoleErrorSpy = spyOn(console, "error").mockImplementation(
      () => {},
    );
    const { emailClient } = createEmailClient({
      throws: new Error("network down"),
    });

    await expect(
      sendCommentNotificationEmails({
        ...baseInput,
        emailClient,
        parentAuthor: null,
      }),
    ).resolves.toBeUndefined();

    expect(consoleErrorSpy).toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });
});
