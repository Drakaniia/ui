import type { CommentEmailClient } from "@/features/blog/lib/comment-emails.server";

export class MissingBrevoApiKeyError extends Error {
  constructor() {
    super("BREVO_API_KEY is required to send emails.");
    this.name = "MissingBrevoApiKeyError";
  }
}

function parseFromAddress(from: string): { name?: string; email: string } {
  const match = /^(.*?)<([^>]+)>$/.exec(from.trim());
  if (match) {
    const name = match[1]?.trim();
    return { name: name || undefined, email: match[2]!.trim() };
  }
  return { email: from.trim() };
}

let brevoClient: CommentEmailClient | undefined;

/**
 * Returns a Brevo client compatible with `CommentEmailClient`. Emails are sent
 * via the Brevo REST API (`POST /v3/smtp/email`) with the sender email set in
 * `payload.from` — that sender must be verified in the Brevo dashboard
 * (single-sender verification, no custom domain required).
 */
export function getBrevoClient(): CommentEmailClient {
  if (brevoClient) return brevoClient;

  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    throw new MissingBrevoApiKeyError();
  }

  brevoClient = {
    emails: {
      async send(payload) {
        const { name, email } = parseFromAddress(payload.from);

        const response = await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: {
            "api-key": apiKey,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            sender: { name, email },
            to: [{ email: payload.to }],
            subject: payload.subject,
            htmlContent: payload.html,
            ...(payload.replyTo
              ? { replyTo: { email: payload.replyTo } }
              : {}),
          }),
        });

        const data = (await response.json().catch(() => ({}))) as {
          message?: string;
          messageId?: string;
        };

        if (!response.ok) {
          return {
            error: {
              message:
                data.message ??
                `Brevo request failed with status ${response.status}`,
            },
          };
        }

        return { data: { id: data.messageId } };
      },
    },
  };

  return brevoClient;
}
