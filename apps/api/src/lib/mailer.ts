import type { Logger } from "pino";

export interface Mail {
  to: string;
  subject: string;
  text: string;
}

export type SendMail = (mail: Mail) => Promise<void>;

/**
 * Until the department chooses an email provider, development prints emails to the API log.
 * Production refuses instead, because the emails contain private sign-in links.
 */
export function createMailer(nodeEnv: string, logger: Logger): SendMail {
  return async (mail) => {
    if (nodeEnv === "production") {
      throw new Error("No email provider is configured, so the email was not sent");
    }
    logger.info(`Email (not sent) to ${mail.to}\nSubject: ${mail.subject}\n\n${mail.text}`);
  };
}
