import nodemailer from "nodemailer";

type SmtpTransportConfig =
  | string
  | {
      host: string;
      port: number;
      secure: boolean;
      auth?: {
        user: string;
        pass: string;
      };
    };

type NotificationEmailConfig = {
  from: string;
  recipients: string[];
  transport: SmtpTransportConfig;
};

export type NotificationEmailMessage = {
  subject: string;
  text: string;
  html: string;
};

function parseRecipients(value: string) {
  return value
    .split(/[,;\n]/)
    .map((recipient) => recipient.trim())
    .filter(Boolean);
}

function parseSecureFlag(value: string, port: number) {
  if (!value) {
    return port === 465;
  }

  return value.toLowerCase() === "true";
}

export function getNotificationEmailConfig(): NotificationEmailConfig | null {
  const from = process.env.ALERT_EMAIL_FROM ?? "";
  const recipients = parseRecipients(process.env.ALERT_EMAIL_TO ?? "");

  if (!from || recipients.length === 0) {
    return null;
  }

  const smtpUrl = process.env.SMTP_URL?.trim() ?? "";

  if (smtpUrl) {
    return {
      from,
      recipients,
      transport: smtpUrl,
    };
  }

  const host = process.env.SMTP_HOST?.trim() ?? "";
  const portValue = process.env.SMTP_PORT?.trim() ?? "587";
  const port = Number.parseInt(portValue, 10);
  const secure = parseSecureFlag(process.env.SMTP_SECURE ?? "", port);
  const user = process.env.SMTP_USER?.trim() ?? "";
  const pass = process.env.SMTP_PASS?.trim() ?? "";

  if (!host || !Number.isFinite(port) || port <= 0) {
    return null;
  }

  return {
    from,
    recipients,
    transport: {
      host,
      port,
      secure,
      auth: user && pass ? { user, pass } : undefined,
    },
  };
}

export function hasNotificationEmailConfig() {
  return Boolean(getNotificationEmailConfig());
}

export async function sendNotificationEmail(message: NotificationEmailMessage) {
  const config = getNotificationEmailConfig();

  if (!config) {
    throw new Error(
      "Missing SMTP email settings. Add ALERT_EMAIL_FROM, ALERT_EMAIL_TO, and either SMTP_URL or SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS in .env.local.",
    );
  }

  const transporter = nodemailer.createTransport(config.transport);

  await transporter.sendMail({
    from: config.from,
    to: config.recipients,
    subject: message.subject,
    text: message.text,
    html: message.html,
  });
}
