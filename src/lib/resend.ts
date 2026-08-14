import { Resend } from "resend";

let resendClient: Resend | undefined;

export class MissingResendApiKeyError extends Error {
  constructor() {
    super("RESEND_API_KEY is required to send emails.");
    this.name = "MissingResendApiKeyError";
  }
}

export function getResendClient(): Resend {
  if (resendClient) return resendClient;

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new MissingResendApiKeyError();
  }

  resendClient = new Resend(apiKey);
  return resendClient;
}
