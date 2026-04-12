type NotificationSmsConfig = {
  accountSid: string;
  authToken: string;
  from: string;
  recipients: string[];
};

export type NotificationSmsMessage = {
  text: string;
};

function parseRecipients(value: string) {
  return value
    .split(/[,;\n]/)
    .map((recipient) => recipient.trim())
    .filter(Boolean);
}

export function getNotificationSmsConfig(): NotificationSmsConfig | null {
  const accountSid = process.env.TWILIO_ACCOUNT_SID ?? "";
  const authToken = process.env.TWILIO_AUTH_TOKEN ?? "";
  const from = process.env.ALERT_SMS_FROM ?? "";
  const recipients = parseRecipients(process.env.ALERT_SMS_TO ?? "");

  if (!accountSid || !authToken || !from || recipients.length === 0) {
    return null;
  }

  return {
    accountSid,
    authToken,
    from,
    recipients,
  };
}

export function hasNotificationSmsConfig() {
  return Boolean(getNotificationSmsConfig());
}

export async function sendNotificationSms(message: NotificationSmsMessage) {
  const config = getNotificationSmsConfig();

  if (!config) {
    throw new Error(
      "Missing SMS notification settings. Add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, ALERT_SMS_FROM, and ALERT_SMS_TO to .env.local.",
    );
  }

  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${config.accountSid}/Messages.json`;
  const authorization = Buffer.from(
    `${config.accountSid}:${config.authToken}`,
  ).toString("base64");

  for (const to of config.recipients) {
    const form = new URLSearchParams();
    form.set("To", to);
    form.set("From", config.from);
    form.set("Body", message.text);

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Basic ${authorization}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: form.toString(),
    });

    if (!response.ok) {
      const responseText = await response.text();

      throw new Error(
        `SMS delivery failed with status ${response.status}: ${responseText}`,
      );
    }
  }
}
