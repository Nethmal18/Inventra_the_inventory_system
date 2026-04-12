import {
  formatExpiryDate,
  getDaysUntilExpiry,
  getExpiryTone,
  type ExpiryTone,
} from "@/lib/expiry";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  sendNotificationEmail,
  hasNotificationEmailConfig,
} from "@/lib/notifications/email";
import {
  sendNotificationSms,
  hasNotificationSmsConfig,
} from "@/lib/notifications/sms";

export type AlertType = "14_days" | "7_days" | "4_days" | "1_day";

type AlertStatus = "pending" | "sent" | "dismissed" | "failed";

type RawAlertBatchRow = {
  id: string;
  quantity: number;
  manufactured_on: string | null;
  expires_on: string;
  products:
    | {
        name: string;
        brand: string | null;
        categories:
          | {
              name: string;
            }
          | {
              name: string;
            }[]
          | null;
      }
    | {
        name: string;
        brand: string | null;
        categories:
          | {
              name: string;
            }
          | {
              name: string;
            }[]
          | null;
      }[]
    | null;
};

type RawAlertRow = {
  id: string;
  alert_date: string;
  alert_type: AlertType;
  batch_id: string;
  created_at: string;
  status: AlertStatus;
  product_batches: RawAlertBatchRow | RawAlertBatchRow[] | null;
};

type ExistingAlertRow = {
  id: string;
  alert_type: AlertType;
  batch_id: string;
  status: AlertStatus;
};

type SyncBatchRow = {
  id: string;
  quantity: number;
  manufactured_on: string | null;
  expires_on: string;
  products:
    | {
        name: string;
        brand: string | null;
        categories:
          | {
              name: string;
            }
          | {
              name: string;
            }[]
          | null;
      }
    | {
        name: string;
        brand: string | null;
        categories:
          | {
              name: string;
            }
          | {
              name: string;
            }[]
          | null;
      }[]
    | null;
};

export type DashboardAlert = {
  id: string;
  batchId: string;
  productName: string;
  brand: string | null;
  category: string;
  quantity: number;
  manufacturedOn: string | null;
  expiresOn: string;
  alertType: AlertType;
  alertDate: string;
  createdAt: string;
  daysUntilExpiry: number;
  tone: ExpiryTone;
  badge: string;
  title: string;
  detail: string;
};

export type AlertSyncResult = {
  created: number;
  dismissed: number;
  emailed: number;
  emailFailed: number;
  smsSent: number;
};

type AlertSyncOptions = {
  sendEmail?: boolean;
  sendSms?: boolean;
};

const alertPriority: Record<AlertType, number> = {
  "1_day": 0,
  "4_days": 1,
  "7_days": 2,
  "14_days": 3,
};

function asFirst<T>(value: T | T[] | null | undefined) {
  if (!value) {
    return null;
  }

  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function getDesiredAlertType(daysUntilExpiry: number): AlertType | null {
  if (daysUntilExpiry < 0) {
    return null;
  }

  if (daysUntilExpiry <= 1) {
    return "1_day";
  }

  if (daysUntilExpiry <= 4) {
    return "4_days";
  }

  if (daysUntilExpiry <= 7) {
    return "7_days";
  }

  if (daysUntilExpiry <= 14) {
    return "14_days";
  }

  return null;
}

function getAlertBadge(alertType: AlertType) {
  switch (alertType) {
    case "1_day":
      return "1 day left";
    case "4_days":
      return "4 days left";
    case "7_days":
      return "7 days left";
    default:
      return "14 days left";
  }
}

function getAlertDetail(
  productName: string,
  daysUntilExpiry: number,
  expiresOn: string,
  quantity: number,
) {
  if (daysUntilExpiry < 0) {
    return `${productName} expired on ${formatExpiryDate(expiresOn)}. ${quantity} units still need attention.`;
  }

  if (daysUntilExpiry === 0) {
    return `${productName} expires today. ${quantity} units should be checked immediately.`;
  }

  return `${productName} expires on ${formatExpiryDate(expiresOn)}. ${quantity} units should be reviewed now.`;
}

function getAlertEmailSubject(
  productName: string,
  alertType: AlertType,
  daysUntilExpiry: number,
) {
  const prefix = "[Inventra]";

  if (daysUntilExpiry <= 1) {
    return `${prefix} ${productName} expires tomorrow`;
  }

  if (daysUntilExpiry <= 4) {
    return `${prefix} ${productName} expires within 4 days`;
  }

  if (daysUntilExpiry <= 7) {
    return `${prefix} ${productName} expires within 7 days`;
  }

  return `${prefix} ${productName} expires within 14 days`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getAlertEmailMessage(batch: SyncBatchRow, alertType: AlertType) {
  const product = asFirst(batch.products);
  const category = asFirst(product?.categories ?? null);

  if (!product) {
    return null;
  }

  const daysUntilExpiry = getDaysUntilExpiry(batch.expires_on);
  const title = `${product.name} needs review`;
  const detail = getAlertDetail(
    product.name,
    daysUntilExpiry,
    batch.expires_on,
    batch.quantity,
  );
  const subject = getAlertEmailSubject(
    product.name,
    alertType,
    daysUntilExpiry,
  );
  const urgencyLabel = getAlertBadge(alertType);
  const brandName = product.brand ?? "No brand";
  const categoryName = category?.name ?? "Uncategorized";
  const manufacturedOn = batch.manufactured_on
    ? formatExpiryDate(batch.manufactured_on)
    : "MFD not set";
  const expiryOn = formatExpiryDate(batch.expires_on);
  const theme =
    alertType === "1_day"
      ? {
          badgeBackground: "#FEE4E2",
          badgeColor: "#B42318",
          borderColor: "#F8B4B4",
          accent: "#B42318",
        }
      : alertType === "4_days"
        ? {
            badgeBackground: "#FEF0C7",
            badgeColor: "#B54708",
            borderColor: "#F9DB8B",
            accent: "#B54708",
          }
        : {
            badgeBackground: "#E8F1FF",
            badgeColor: "#1D4ED8",
            borderColor: "#C9DBFF",
            accent: "#1D4ED8",
          };

  const lines = [
    title,
    "",
    detail,
    "",
    `Product: ${product.name}`,
    `Brand: ${brandName}`,
    `Category: ${categoryName}`,
    `Quantity: ${batch.quantity}`,
    `MFD: ${manufacturedOn}`,
    `Expiry: ${expiryOn}`,
    "",
    "Open the dashboard and dismiss the alert after the stock is checked.",
  ];

  return {
    subject,
    text: lines.join("\n"),
    html: `
      <div style="margin:0;padding:24px;background:#F7F3EA;font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:#2D2418">
        <span style="display:none!important;visibility:hidden;opacity:0;height:0;width:0;overflow:hidden">
          ${escapeHtml(detail)}
        </span>
        <table role="presentation" style="width:100%;max-width:620px;margin:0 auto;border-collapse:collapse">
          <tbody>
            <tr>
              <td style="padding:0 0 12px">
                <p style="margin:0;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:#926A2A">
                  Inventra Alert Center
                </p>
              </td>
            </tr>
            <tr>
              <td style="background:#FFFFFF;border:1px solid #E7DCC9;border-radius:18px;padding:24px">
                <p style="margin:0 0 12px">
                  <span style="display:inline-block;background:${theme.badgeBackground};color:${theme.badgeColor};padding:6px 10px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase">
                    ${escapeHtml(urgencyLabel)}
                  </span>
                </p>
                <h1 style="margin:0 0 8px;font-size:26px;line-height:1.25;color:#1F1A12">
                  ${escapeHtml(title)}
                </h1>
                <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#554833">
                  ${escapeHtml(detail)}
                </p>

                <table role="presentation" style="width:100%;border-collapse:separate;border-spacing:0">
                  <tbody>
                    <tr>
                      <td style="border:1px solid ${theme.borderColor};border-radius:14px;padding:14px 16px;background:#FFFCF6">
                        <table role="presentation" style="width:100%;border-collapse:collapse">
                          <tbody>
                            <tr>
                              <td style="padding:0 0 8px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#8B6A3A;font-weight:700">Product</td>
                              <td style="padding:0 0 8px;font-size:14px;color:#2D2418;text-align:right;font-weight:600">${escapeHtml(product.name)}</td>
                            </tr>
                            <tr>
                              <td style="padding:0 0 8px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#8B6A3A;font-weight:700">Brand</td>
                              <td style="padding:0 0 8px;font-size:14px;color:#2D2418;text-align:right">${escapeHtml(brandName)}</td>
                            </tr>
                            <tr>
                              <td style="padding:0 0 8px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#8B6A3A;font-weight:700">Category</td>
                              <td style="padding:0 0 8px;font-size:14px;color:#2D2418;text-align:right">${escapeHtml(categoryName)}</td>
                            </tr>
                            <tr>
                              <td style="padding:0 0 8px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#8B6A3A;font-weight:700">Quantity</td>
                              <td style="padding:0 0 8px;font-size:14px;color:#2D2418;text-align:right;font-weight:700">${escapeHtml(String(batch.quantity))}</td>
                            </tr>
                            <tr>
                              <td style="padding:0 0 8px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#8B6A3A;font-weight:700">MFD</td>
                              <td style="padding:0 0 8px;font-size:14px;color:#2D2418;text-align:right">${escapeHtml(manufacturedOn)}</td>
                            </tr>
                            <tr>
                              <td style="padding:0;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#8B6A3A;font-weight:700">Expiry</td>
                              <td style="padding:0;font-size:14px;color:${theme.accent};text-align:right;font-weight:700">${escapeHtml(expiryOn)}</td>
                            </tr>
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  </tbody>
                </table>

                <p style="margin:18px 0 0;font-size:13px;line-height:1.6;color:#6B5C42">
                  Open Inventra and dismiss this alert after the stock is physically checked.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:12px 2px 0;font-size:11px;line-height:1.5;color:#8C7A5D">
                This message was generated automatically by Inventra inventory alerts.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    `.trim(),
  };
}

function getAlertSmsMessage(batch: SyncBatchRow, alertType: AlertType) {
  const product = asFirst(batch.products);
  const category = asFirst(product?.categories ?? null);

  if (!product) {
    return null;
  }

  const daysUntilExpiry = getDaysUntilExpiry(batch.expires_on);
  const detail = getAlertDetail(
    product.name,
    daysUntilExpiry,
    batch.expires_on,
    batch.quantity,
  );
  const urgency = getAlertBadge(alertType);
  const manufacturedOn = batch.manufactured_on
    ? formatExpiryDate(batch.manufactured_on)
    : "MFD not set";

  return `[Inventra] ${urgency}: ${detail} Product: ${product.name}. Brand: ${
    product.brand ?? "No brand"
  }. Category: ${
    category?.name ?? "Uncategorized"
  }. Qty: ${batch.quantity}. MFD: ${manufacturedOn}. Expiry: ${formatExpiryDate(
    batch.expires_on,
  )}.`;
}

async function sendBatchEmailAlert(
  supabase: ReturnType<typeof createAdminClient>,
  batch: SyncBatchRow,
  alertType: AlertType,
  existingAlert: ExistingAlertRow | undefined,
) {
  if (!hasNotificationEmailConfig()) {
    return false;
  }

  const { data: insertedAlert, error: insertError } = existingAlert
    ? { data: existingAlert, error: null }
    : await supabase
        .from("alerts")
        .insert({
          alert_date: new Date().toISOString().slice(0, 10),
          alert_type: alertType,
          batch_id: batch.id,
          channel: "email",
          status: "pending",
        })
        .select("id,batch_id,alert_type,status")
        .single();

  if (insertError || !insertedAlert) {
    throw insertError ?? new Error("Unable to create email alert record.");
  }

  if (existingAlert?.status !== "pending") {
    const { error: resetError } = await supabase
      .from("alerts")
      .update({ status: "pending", sent_at: null })
      .eq("id", insertedAlert.id);

    if (resetError) {
      throw resetError;
    }
  }

  const message = getAlertEmailMessage(batch, alertType);

  if (!message) {
    return false;
  }

  try {
    await sendNotificationEmail(message);

    const { error: sentError } = await supabase
      .from("alerts")
      .update({ status: "sent", sent_at: new Date().toISOString() })
      .eq("id", insertedAlert.id);

    if (sentError) {
      throw sentError;
    }

    return true;
  } catch {
    const { error: failedError } = await supabase
      .from("alerts")
      .update({ status: "failed" })
      .eq("id", insertedAlert.id);

    if (failedError) {
      throw failedError;
    }

    return false;
  }
}

async function sendBatchSmsAlert(
  supabase: ReturnType<typeof createAdminClient>,
  batch: SyncBatchRow,
  alertType: AlertType,
  existingAlert: ExistingAlertRow | undefined,
) {
  if (!hasNotificationSmsConfig()) {
    return false;
  }

  const { data: insertedAlert, error: insertError } = existingAlert
    ? { data: existingAlert, error: null }
    : await supabase
        .from("alerts")
        .insert({
          alert_date: new Date().toISOString().slice(0, 10),
          alert_type: alertType,
          batch_id: batch.id,
          channel: "sms",
          status: "pending",
        })
        .select("id,batch_id,alert_type,status")
        .single();

  if (insertError || !insertedAlert) {
    throw insertError ?? new Error("Unable to create SMS alert record.");
  }

  if (existingAlert?.status !== "pending") {
    const { error: resetError } = await supabase
      .from("alerts")
      .update({ status: "pending", sent_at: null })
      .eq("id", insertedAlert.id);

    if (resetError) {
      throw resetError;
    }
  }

  const message = getAlertSmsMessage(batch, alertType);

  if (!message) {
    return false;
  }

  try {
    await sendNotificationSms({ text: message });

    const { error: sentError } = await supabase
      .from("alerts")
      .update({ status: "sent", sent_at: new Date().toISOString() })
      .eq("id", insertedAlert.id);

    if (sentError) {
      throw sentError;
    }

    return true;
  } catch {
    const { error: failedError } = await supabase
      .from("alerts")
      .update({ status: "failed" })
      .eq("id", insertedAlert.id);

    if (failedError) {
      throw failedError;
    }

    return false;
  }
}

function mapAlertRow(row: RawAlertRow): DashboardAlert | null {
  const batch = asFirst(row.product_batches);
  const product = asFirst(batch?.products ?? null);
  const category = asFirst(product?.categories ?? null);

  if (!batch || !product) {
    return null;
  }

  const daysUntilExpiry = getDaysUntilExpiry(batch.expires_on);
  const tone = getExpiryTone(daysUntilExpiry);

  return {
    id: row.id,
    batchId: row.batch_id,
    productName: product.name,
    brand: product.brand,
    category: category?.name ?? "Uncategorized",
    quantity: batch.quantity,
    manufacturedOn: batch.manufactured_on,
    expiresOn: batch.expires_on,
    alertType: row.alert_type,
    alertDate: row.alert_date,
    createdAt: row.created_at,
    daysUntilExpiry,
    tone,
    badge: getAlertBadge(row.alert_type),
    title: `${product.name} needs review`,
    detail: getAlertDetail(
      product.name,
      daysUntilExpiry,
      batch.expires_on,
      batch.quantity,
    ),
  };
}

export function formatAlertManufacturedDate(manufacturedOn: string | null) {
  return manufacturedOn ? formatExpiryDate(manufacturedOn) : "MFD not set";
}

export async function syncDashboardAlerts(
  options: AlertSyncOptions = {},
): Promise<AlertSyncResult> {
  const supabase = createAdminClient();
  const today = new Date().toISOString().slice(0, 10);
  const sendEmail = options.sendEmail ?? true;
  const sendSms = options.sendSms ?? true;

  const { data: batches, error: batchError } = await supabase
    .from("product_batches")
    .select(
      "id,quantity,manufactured_on,expires_on,products(name,brand,categories(name))",
    )
    .eq("status", "active")
    .not("expires_on", "is", null);

  if (batchError) {
    throw batchError;
  }

  const batchRows = ((batches ?? []) as SyncBatchRow[]).filter(
    (batch) => Boolean(batch.expires_on),
  );
  const batchIds = batchRows.map((batch) => batch.id);

  const { data: existingAlerts, error: existingAlertError } = await supabase
    .from("alerts")
    .select("id,batch_id,alert_type,status")
    .eq("channel", "dashboard");

  if (existingAlertError) {
    throw existingAlertError;
  }

  const { data: existingEmailAlerts, error: existingEmailAlertError } = await supabase
    .from("alerts")
    .select("id,batch_id,alert_type,status")
    .eq("channel", "email");

  if (existingEmailAlertError) {
    throw existingEmailAlertError;
  }

  const { data: existingSmsAlerts, error: existingSmsAlertError } = await supabase
    .from("alerts")
    .select("id,batch_id,alert_type,status")
    .eq("channel", "sms");

  if (existingSmsAlertError) {
    throw existingSmsAlertError;
  }

  const activeBatchIds = new Set(batchIds);
  const existingByBatch = new Map<string, ExistingAlertRow[]>();
  const existingEmailByBatch = new Map<string, ExistingAlertRow[]>();
  const existingSmsByBatch = new Map<string, ExistingAlertRow[]>();

  ((existingAlerts ?? []) as ExistingAlertRow[]).forEach((alert) => {
    const rows = existingByBatch.get(alert.batch_id) ?? [];
    rows.push(alert);
    existingByBatch.set(alert.batch_id, rows);
  });

  ((existingEmailAlerts ?? []) as ExistingAlertRow[]).forEach((alert) => {
    const rows = existingEmailByBatch.get(alert.batch_id) ?? [];
    rows.push(alert);
    existingEmailByBatch.set(alert.batch_id, rows);
  });

  ((existingSmsAlerts ?? []) as ExistingAlertRow[]).forEach((alert) => {
    const rows = existingSmsByBatch.get(alert.batch_id) ?? [];
    rows.push(alert);
    existingSmsByBatch.set(alert.batch_id, rows);
  });

  const alertsToCreate: Array<{
    alert_date: string;
    alert_type: AlertType;
    batch_id: string;
    channel: "dashboard";
    status: "pending";
  }> = [];
  const alertIdsToDismiss = new Set<string>();
  let emailed = 0;
  let emailFailed = 0;
  let smsSent = 0;

  for (const alert of (existingAlerts ?? []) as ExistingAlertRow[]) {
    if (alert.status === "pending" && !activeBatchIds.has(alert.batch_id)) {
      alertIdsToDismiss.add(alert.id);
    }
  }

  for (const alert of (existingEmailAlerts ?? []) as ExistingAlertRow[]) {
    if (alert.status === "pending" && !activeBatchIds.has(alert.batch_id)) {
      alertIdsToDismiss.add(alert.id);
    }
  }

  for (const alert of (existingSmsAlerts ?? []) as ExistingAlertRow[]) {
    if (alert.status === "pending" && !activeBatchIds.has(alert.batch_id)) {
      alertIdsToDismiss.add(alert.id);
    }
  }

  for (const batch of batchRows) {
    const daysUntilExpiry = getDaysUntilExpiry(batch.expires_on);
    const desiredAlertType = getDesiredAlertType(daysUntilExpiry);
    const batchAlerts = existingByBatch.get(batch.id) ?? [];
    const batchEmailAlerts = existingEmailByBatch.get(batch.id) ?? [];
    const batchSmsAlerts = existingSmsByBatch.get(batch.id) ?? [];

    for (const alert of batchAlerts) {
      if (
        alert.status === "pending" &&
        (!desiredAlertType || alert.alert_type !== desiredAlertType)
      ) {
        alertIdsToDismiss.add(alert.id);
      }
    }

    if (!desiredAlertType) {
      continue;
    }

    const alertAlreadyExists = batchAlerts.some(
      (alert) => alert.alert_type === desiredAlertType,
    );
    const emailAlert = batchEmailAlerts.find(
      (alert) => alert.alert_type === desiredAlertType,
    );
    const smsAlert = batchSmsAlerts.find(
      (alert) => alert.alert_type === desiredAlertType,
    );

    if (!alertAlreadyExists) {
      alertsToCreate.push({
        alert_date: today,
        alert_type: desiredAlertType,
        batch_id: batch.id,
        channel: "dashboard",
        status: "pending",
      });
    }

    if (sendEmail && hasNotificationEmailConfig()) {
      if (emailAlert?.status !== "sent") {
        const emailSent = await sendBatchEmailAlert(
          supabase,
          batch,
          desiredAlertType,
          emailAlert,
        );

        if (emailSent) {
          emailed += 1;
        } else {
          emailFailed += 1;
        }
      }
    }

    if (sendSms && hasNotificationSmsConfig()) {
      if (smsAlert?.status === "sent") {
        continue;
      }

      const smsWasSent = await sendBatchSmsAlert(
        supabase,
        batch,
        desiredAlertType,
        smsAlert,
      );

      if (smsWasSent) {
        smsSent += 1;
      }
    }
  }

  if (alertIdsToDismiss.size > 0) {
    const { error: dismissError } = await supabase
      .from("alerts")
      .update({ status: "dismissed" })
      .in("id", Array.from(alertIdsToDismiss));

    if (dismissError) {
      throw dismissError;
    }
  }

  if (alertsToCreate.length > 0) {
    const { error: insertError } = await supabase
      .from("alerts")
      .insert(alertsToCreate);

    if (insertError) {
      throw insertError;
    }
  }

  return {
    created: alertsToCreate.length,
    dismissed: alertIdsToDismiss.size,
    emailed,
    emailFailed,
    smsSent,
  };
}

export async function getDashboardAlerts(): Promise<DashboardAlert[]> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("alerts")
    .select(
      "id,alert_date,alert_type,batch_id,created_at,status,product_batches(id,quantity,manufactured_on,expires_on,products(name,brand,categories(name)))",
    )
    .eq("channel", "dashboard")
    .eq("status", "pending");

  if (error) {
    throw error;
  }

  return ((data ?? []) as unknown as RawAlertRow[])
    .map(mapAlertRow)
    .filter((alert): alert is DashboardAlert => Boolean(alert))
    .sort((left, right) => {
      const priorityDelta =
        alertPriority[left.alertType] - alertPriority[right.alertType];

      if (priorityDelta !== 0) {
        return priorityDelta;
      }

      return left.daysUntilExpiry - right.daysUntilExpiry;
    });
}
