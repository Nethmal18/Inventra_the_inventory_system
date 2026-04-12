import type { ReactNode } from "react";
import Link from "next/link";
import {
  archiveBatchAction,
  createBatchAction,
  createProductAction,
  dismissAlertAction,
  refreshAlertsAction,
  removeBatchStockAction,
  updateBatchAction,
} from "@/app/actions/inventory";
import { SelectOrCreateTextField } from "@/app/select-or-create-text-field";
import { LanguageSwitcherWrapper } from "@/app/language-switcher";
import { getTranslations } from "@/lib/i18n/server";
import { getExpiryToneClasses } from "@/lib/expiry";
import {
  formatBatchExpiry,
  formatBatchManufacturedDate,
  getInventoryDashboard,
} from "@/lib/inventory-dashboard";

type MetricCardProps = {
  label: string;
  value: string;
  detail: string;
  tone: "danger" | "warning" | "accent" | "safe";
};

type PageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

type UiLocale = "en" | "si";

function MetricCard({ label, value, detail, tone }: MetricCardProps) {
  const toneClasses = {
    danger: "border-danger/15 bg-danger-soft text-danger",
    warning: "border-warn/15 bg-warn-soft text-warn",
    accent: "border-accent/15 bg-accent-soft text-accent",
    safe: "border-safe/15 bg-safe-soft text-safe",
  };

  return (
    <article className="lift-card shine-card rounded-3xl border border-border bg-panel px-5 py-5 shadow-[0_18px_50px_rgba(59,48,32,0.08)] backdrop-blur">
      <span
        className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] ${toneClasses[tone]}`}
      >
        {label}
      </span>
      <p className="mt-5 text-4xl font-semibold tracking-tight text-foreground">
        {value}
      </p>
      <p className="mt-2 text-sm leading-6 text-muted">{detail}</p>
    </article>
  );
}

function FormField({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm text-muted" htmlFor={htmlFor}>
      <span className="font-medium text-foreground">{label}</span>
      {children}
    </label>
  );
}

function getParamValue(
  params: Record<string, string | string[] | undefined>,
  key: string,
) {
  const value = params[key];

  return Array.isArray(value) ? value[0] : value;
}

function getFeedbackMessage(
  params: Record<string, string | string[] | undefined>,
  locale: UiLocale,
) {
  const isSinhala = locale === "si";
  const status = getParamValue(params, "status");
  const error = getParamValue(params, "error");
  const statusMessages = isSinhala
    ? {
        "product-created": {
          title: "à¶±à·’à·‚à·Šà¶´à·à¶¯à¶±à¶º à·ƒà·”à¶»à¶šà·’à¶± à¶½à¶¯à·“",
          body: "à¶±à·’à·‚à·Šà¶´à·à¶¯à¶±à¶º à¶¯à·à¶±à·Š à¶”à¶¶à¶œà·š à¶­à·œà¶œ à¶½à·à¶ºà·’à·ƒà·Šà¶­à·”à·€à·š à¶‡à¶­. à¶Šà·…à¶Ÿà¶§ à¶­à·œà¶œ à¶¶à·à¶ à·Š à¶‘à¶šà¶šà·Š à·ƒà¶§à·„à¶±à·Š à¶šà¶»à¶±à·Šà¶±.",
        },
        "batch-created": {
          title: "à¶¶à·à¶ à·Š à·ƒà·”à¶»à¶šà·’à¶± à¶½à¶¯à·“",
          body: "à¶­à·œà¶œ à¶¶à·à¶ à·Š à¶‘à¶š à¶‘à¶šà·Š à¶šà¶» à¶‡à¶­. à¶¯à·à¶±à·Š à¶‘à¶º à¶šà¶½à·Š à¶‰à¶šà·”à¶­à·Š à¶…à¶°à·“à¶šà·Šà·‚à¶«à¶ºà·š à¶´à·™à¶±à·Šà·€à¶ºà·’.",
        },
        "batch-updated": {
          title: "à¶¶à·à¶ à·Š à¶ºà·à·€à¶­à·Šà¶šà·à¶½à·“à¶± à·€à·’à¶º",
          body: "à¶¶à·à¶ à·Š à·€à·’à·ƒà·Šà¶­à¶» à¶ºà·à·€à¶­à·Šà¶šà·à¶½à·“à¶± à¶šà¶» à¶šà¶½à·Š à¶‰à¶šà·”à¶­à·Š à¶…à¶°à·“à¶šà·Šà·‚à¶«à¶º à¶±à·à·€à·”à¶¸à·Š à¶šà¶» à¶‡à¶­.",
        },
        "batch-removed": {
          title: "à¶­à·œà¶œà¶º à¶ºà·à·€à¶­à·Šà¶šà·à¶½à·“à¶± à·€à·’à¶º",
          body: "à¶‰à·€à¶­à·Š à¶šà·… à¶´à·Šâ€à¶»à¶¸à·à¶«à¶º à·ƒà¶§à·„à¶±à·Š à¶šà¶» à¶¶à·à¶ à·Š à¶¸à·”à·…à·” à¶´à·Šâ€à¶»à¶¸à·à¶«à¶º à¶ºà·à·€à¶­à·Šà¶šà·à¶½à·“à¶± à¶šà¶» à¶‡à¶­.",
        },
        "batch-archived": {
          title: "à¶¶à·à¶ à·Š à¶‰à·€à¶­à·Š à¶šà¶»à¶± à¶½à¶¯à·“",
          body: "à¶¶à·à¶ à·Š à·ƒà¶šà·Šâ€à¶»à·“à¶º à¶­à·œà¶œà¶ºà·™à¶±à·Š à¶‰à·€à¶­à·Š à¶šà¶» à¶šà¶½à·Š à¶‰à¶šà·”à¶­à·Š à·€à¶œà·”à·€à·™à¶±à·Š à·ƒà¶Ÿà·€à· à¶‡à¶­.",
        },
        "alerts-refreshed": {
          title: "à¶¯à·à¶±à·”à¶¸à·Šà¶¯à·“à¶¸à·Š à¶ºà·à·€à¶­à·Šà¶šà·à¶½à·“à¶± à·€à·’à¶º",
          body: "à¶ºà·™à¶¯à·”à¶¸ à·ƒà¶šà·Šâ€à¶»à·“à¶º à¶­à·œà¶œà¶º à¶±à·à·€à¶­ à¶´à¶»à·“à¶šà·Šà·‚à· à¶šà¶» à¶šà¶½à·Š à¶‰à¶šà·”à¶­à·Š à¶¯à·à¶±à·”à¶¸à·Šà¶¯à·“à¶¸à·Š à¶±à·à·€à·”à¶¸à·Š à¶šà¶» à¶‡à¶­.",
        },
        "alert-dismissed": {
          title: "à¶¯à·à¶±à·”à¶¸à·Šà¶¯à·“à¶¸ à¶‰à·€à¶­à·Š à¶šà¶»à¶± à¶½à¶¯à·“",
          body: "à¶‘à¶¸ à¶©à·‘à·‚à·Šà¶¶à·à¶©à·Š à¶¯à·à¶±à·”à¶¸à·Šà¶¯à·“à¶¸ à¶´à·œà¶»à·œà¶­à·Šà¶­à·” à¶½à·à¶ºà·’à·ƒà·Šà¶­à·”à·€à·™à¶±à·Š à·ƒà¶Ÿà·€à· à¶‡à¶­.",
        },
      }
    : {
        "product-created": {
          title: "Product saved",
          body: "The product is now in your inventory list. You can record a stock batch next.",
        },
        "batch-created": {
          title: "Batch saved",
          body: "The stock batch was added and will now show up in expiry tracking.",
        },
        "batch-updated": {
          title: "Batch updated",
          body: "The batch details were updated and expiry tracking has been refreshed.",
        },
        "batch-removed": {
          title: "Stock updated",
          body: "The removed quantity was recorded and the batch total was updated.",
        },
        "batch-archived": {
          title: "Batch removed",
          body: "The batch was removed from active stock and hidden from the expiry table.",
        },
        "alerts-refreshed": {
          title: "Alerts refreshed",
          body: "The app checked active stock again and refreshed the pending expiry alerts.",
        },
        "alert-dismissed": {
          title: "Alert dismissed",
          body: "That dashboard notification was hidden from the pending alerts list.",
        },
      };

  if (status === "product-created") {
    return {
      tone: "accent" as const,
      ...statusMessages["product-created"],
    };
  }

  if (status === "batch-created") {
    return {
      tone: "accent" as const,
      ...statusMessages["batch-created"],
    };
  }

  if (status === "batch-updated") {
    return {
      tone: "accent" as const,
      ...statusMessages["batch-updated"],
    };
  }

  if (status === "batch-removed") {
    return {
      tone: "accent" as const,
      ...statusMessages["batch-removed"],
    };
  }

  if (status === "batch-archived") {
    return {
      tone: "accent" as const,
      ...statusMessages["batch-archived"],
    };
  }

  if (status === "alerts-refreshed") {
    const emailFailedValue = Number.parseInt(
      getParamValue(params, "emailFailed") ?? "0",
      10,
    );

    if (Number.isFinite(emailFailedValue) && emailFailedValue > 0) {
      return {
        tone: "warning" as const,
        title: isSinhala
          ? "à¶œà·à¶§à·…à·” à·ƒà¶¸à¶Ÿ à¶¯à·à¶±à·”à¶¸à·Šà¶¯à·“à¶¸à·Š à¶ºà·à·€à¶­à·Šà¶šà·à¶½à·“à¶± à·€à·’à¶º"
          : "Alerts refreshed with issues",
        body: isSinhala
          ? `à¶©à·‘à·‚à·Šà¶¶à·à¶©à·Š à¶¯à·à¶±à·”à¶¸à·Šà¶¯à·“à¶¸à·Š à¶ºà·à·€à¶­à·Šà¶šà·à¶½à·“à¶± à·€à·”à¶«à·. à¶±à¶¸à·”à¶­à·Š à¶Šà¶¸à·šà¶½à·Š ${emailFailedValue}à¶šà·Š à¶ºà·à·€à·“à¶¸à¶§ à¶…à·ƒà·à¶»à·Šà¶®à¶š à·€à·’à¶º. SMTP host/login à·ƒà·„ sender à·ƒà·à¶šà·ƒà·”à¶¸à·Š à¶´à¶»à·“à¶šà·Šà·‚à· à¶šà¶»à¶±à·Šà¶±.`
          : `In-app alerts were refreshed, but ${emailFailedValue} email notification${emailFailedValue === 1 ? "" : "s"} failed to send. Check your SMTP host/login and sender settings.`,
      };
    }

    return {
      tone: "accent" as const,
      ...statusMessages["alerts-refreshed"],
    };
  }

  if (status === "alert-dismissed") {
    return {
      tone: "accent" as const,
      ...statusMessages["alert-dismissed"],
    };
  }

  if (!error) {
    return null;
  }

  const errorMessages: Record<string, { title: string; body: string }> = isSinhala
    ? {
        "product-fields": {
          title: "à¶±à·’à·‚à·Šà¶´à·à¶¯à¶± à·€à·’à·ƒà·Šà¶­à¶» à¶…à·ƒà¶¸à·Šà¶´à·–à¶»à·Šà¶«à¶ºà·’",
          body: "à·ƒà·”à¶»à·à¶šà·“à¶¸à¶§ à¶´à·™à¶» à¶±à·’à·‚à·Šà¶´à·à¶¯à¶± à¶±à·à¶¸à¶ºà¶šà·Š à¶‡à¶­à·”à·…à¶­à·Š à¶šà¶»à¶±à·Šà¶±.",
        },
        "category-save": {
          title: "à¶´à·™à¶»à¶±à·’à¶¸à·’ à·€à¶»à·Šà¶œà¶º à·ƒà¶šà·ƒà·Š à¶šà·… à¶±à·œà·„à·à¶šà·’ à·€à·’à¶º",
          body: "à¶ºà·™à¶¯à·”à¶¸à¶§ à¶´à·™à¶»à¶±à·’à¶¸à·’ à·€à¶»à·Šà¶œà¶º à·ƒà¶šà·ƒà·Š à¶šà·… à¶±à·œà·„à·à¶šà·’ à·€à·’à¶º. à¶±à·à·€à¶­ à¶‹à¶­à·Šà·ƒà·à·„ à¶šà¶»à¶±à·Šà¶±.",
        },
        "product-save": {
          title: "à¶±à·’à·‚à·Šà¶´à·à¶¯à¶±à¶º à·ƒà·”à¶»à·à¶šà·’à¶º à¶±à·œà·„à·à¶šà·’ à·€à·’à¶º",
          body: "à¶±à·’à·‚à·Šà¶´à·à¶¯à¶± à¶±à·à¶¸à¶º, à·€à·™à·…à¶³ à¶±à·à¶¸à¶º à·„à· à·ƒà¶§à·„à¶±à·Š à¶´à¶»à·“à¶šà·Šà·‚à· à¶šà¶» à¶±à·à·€à¶­ à¶‹à¶­à·Šà·ƒà·à·„ à¶šà¶»à¶±à·Šà¶±.",
        },
        "batch-fields": {
          title: "à¶¶à·à¶ à·Š à·€à·’à·ƒà·Šà¶­à¶» à¶…à·ƒà¶¸à·Šà¶´à·–à¶»à·Šà¶«à¶ºà·’",
          body: "à¶±à·’à·‚à·Šà¶´à·à¶¯à¶±à¶ºà¶šà·Š à¶­à·à¶»à· à¶­à·œà¶œ à¶´à·Šâ€à¶»à¶¸à·à¶«à¶º à·ƒà·„ à¶šà¶½à·Š à¶‰à¶šà·”à¶­à·Š à¶¯à·’à¶±à¶º à·ƒà¶šà·ƒà¶±à·Šà¶±.",
        },
        "batch-save": {
          title: "à¶¶à·à¶ à·Š à¶‘à¶š à·ƒà·”à¶»à·à¶šà·’à¶º à¶±à·œà·„à·à¶šà·’ à·€à·’à¶º",
          body: "MFD à·ƒà·„ à¶šà¶½à·Š à¶‰à¶šà·”à¶­à·Š à¶¯à·’à¶± à¶´à¶»à·“à¶šà·Šà·‚à· à¶šà¶» à¶±à·à·€à¶­ à¶‹à¶­à·Šà·ƒà·à·„ à¶šà¶»à¶±à·Šà¶±.",
        },
        "batch-edit-fields": {
          title: "à¶ºà·à·€à¶­à·Šà¶šà·à¶½à·“à¶± à·€à·’à·ƒà·Šà¶­à¶» à¶…à·ƒà¶¸à·Šà¶´à·–à¶»à·Šà¶«à¶ºà·’",
          body: "à¶¶à·à¶ à·Š à¶ºà·à·€à¶­à·Šà¶šà·à¶½à·“à¶± à¶šà·’à¶»à·“à¶¸à¶§ à¶´à·™à¶» à·€à¶½à¶‚à¶œà·” à¶´à·Šâ€à¶»à¶¸à·à¶«à¶ºà¶šà·Š à·ƒà·„ à¶šà¶½à·Š à¶‰à¶šà·”à¶­à·Š à¶¯à·’à¶±à¶ºà¶šà·Š à¶¯à·™à¶±à·Šà¶±.",
        },
        "batch-edit-order": {
          title: "à¶¯à·’à¶±à¶ºà·š à¶…à¶±à·”à¶´à·’à·…à·’à·€à·™à¶½ à·€à·à¶»à¶¯à·’à¶ºà·’",
          body: "à¶±à·’à·‚à·Šà¶´à·à¶¯à·’à¶­ à¶¯à·’à¶±à¶º, à¶šà¶½à·Š à¶‰à¶šà·”à¶­à·Š à¶¯à·’à¶±à¶§ à¶´à·ƒà·”à·€ à·€à·’à¶º à¶±à·œà·„à·à¶š.",
        },
        "batch-edit-save": {
          title: "à¶¶à·à¶ à·Š à¶ºà·à·€à¶­à·Šà¶šà·à¶½à·“à¶± à¶šà·’à¶»à·“à¶¸ à¶…à·ƒà·à¶»à·Šà¶®à¶šà¶ºà·’",
          body: "à¶¯à·à¶±à¶§ à¶¶à·à¶ à·Š à·€à·’à·ƒà·Šà¶­à¶» à¶ºà·à·€à¶­à·Šà¶šà·à¶½à·“à¶± à¶šà·… à¶±à·œà·„à·à¶š. à¶šà¶»à·”à¶«à·à¶šà¶» à¶±à·à·€à¶­ à¶‹à¶­à·Šà·ƒà·à·„ à¶šà¶»à¶±à·Šà¶±.",
        },
        "alert-refresh": {
          title: "à¶¯à·à¶±à·”à¶¸à·Šà¶¯à·“à¶¸à·Š à¶ºà·à·€à¶­à·Šà¶šà·à¶½à·“à¶± à¶šà·… à¶±à·œà·„à·à¶šà·’ à·€à·’à¶º",
          body: "à¶¯à·à¶±à¶§ à¶±à·€à¶­à¶¸ à¶šà¶½à·Š à¶‰à¶šà·”à¶­à·Š à¶¯à·à¶±à·”à¶¸à·Šà¶¯à·“à¶¸à·Š à¶‹à¶­à·Šà¶´à·à¶¯à¶±à¶º à¶šà·… à¶±à·œà·„à·à¶šà·’ à·€à·’à¶º. à¶§à·’à¶š à·€à·šà¶½à·à·€à¶šà·’à¶±à·Š à¶±à·à·€à¶­ à¶‹à¶­à·Šà·ƒà·à·„ à¶šà¶»à¶±à·Šà¶±.",
        },
        "alert-dismiss": {
          title: "à¶¯à·à¶±à·”à¶¸à·Šà¶¯à·“à¶¸ à¶‰à·€à¶­à·Š à¶šà·… à¶±à·œà·„à·à¶šà·’ à·€à·’à¶º",
          body: "à¶‘à¶¸ à¶¯à·à¶±à·”à¶¸à·Šà¶¯à·“à¶¸ à¶¯à·à¶±à·Š à¶ºà·à·€à¶­à·Šà¶šà·à¶½à·“à¶± à¶šà·… à¶±à·œà·„à·à¶š. à¶±à·à·€à¶­ à¶‹à¶­à·Šà·ƒà·à·„ à¶šà¶»à¶±à·Šà¶±.",
        },
        "remove-fields": {
          title: "à¶‰à·€à¶­à·Š à¶šà·’à¶»à·“à¶¸à·š à·€à·’à·ƒà·Šà¶­à¶» à¶…à·ƒà¶¸à·Šà¶´à·–à¶»à·Šà¶«à¶ºà·’",
          body: "à¶¶à·à¶ à·Š à¶‘à¶šà¶šà·Š à¶­à·à¶»à·, à¶‰à·€à¶­à·Š à¶šà·… à¶´à·Šâ€à¶»à¶¸à·à¶«à¶º à·ƒà·„ à·„à·šà¶­à·”à·€ à¶¯à¶šà·Šà·€à¶±à·Šà¶±.",
        },
        "remove-load": {
          title: "à¶¶à·à¶ à·Š à¶‘à¶š à·ƒà·œà¶ºà·à¶œà¶­ à¶±à·œà·„à·à¶šà·’ à·€à·’à¶º",
          body: "à¶´à·’à¶§à·”à·€ à¶±à·à·€à·”à¶¸à·Š à¶šà¶» à¶±à·à·€à¶­ à¶¶à·à¶ à·Š à¶‘à¶š à¶­à·à¶»à¶±à·Šà¶±.",
        },
        "remove-too-much": {
          title: "à¶´à·Šâ€à¶»à¶¸à·à¶«à¶º à·€à·à¶©à·’à¶ºà·’",
          body: "à¶‰à·€à¶­à·Š à¶šà·… à¶´à·Šâ€à¶»à¶¸à·à¶«à¶º, à¶‘à¶¸ à¶¶à·à¶ à·Š à¶‘à¶šà·š à¶‰à¶­à·’à¶»à·’ à¶­à·œà¶œà¶ºà¶§ à·€à¶©à· à·€à·à¶©à·’ à·€à·’à¶º à¶±à·œà·„à·à¶š.",
        },
        "remove-save": {
          title: "à¶‰à·€à¶­à·Š à¶šà·’à¶»à·“à¶¸à·š à·€à·à¶»à·Šà¶­à·à·€ à·ƒà·”à¶»à·à¶šà·’à¶º à¶±à·œà·„à·à¶šà·’ à·€à·’à¶º",
          body: "à¶‰à·€à¶­à·Š à¶šà·’à¶»à·“à¶¸à·š à·€à·à¶»à·Šà¶­à·à·€ à·ƒà·”à¶»à·à¶šà·“à¶¸ à¶…à·ƒà·à¶»à·Šà¶®à¶š à·€à·’à¶º. à¶±à·à·€à¶­ à¶‹à¶­à·Šà·ƒà·à·„ à¶šà¶»à¶±à·Šà¶±.",
        },
        "remove-update": {
          title: "à¶¶à·à¶ à·Š à¶´à·Šâ€à¶»à¶¸à·à¶«à¶º à¶ºà·à·€à¶­à·Šà¶šà·à¶½à·“à¶± à¶±à·œà·€à·“à¶º",
          body: "à¶‰à·€à¶­à·Š à¶šà·’à¶»à·“à¶¸à·š à·€à·à¶»à·Šà¶­à·à·€ à·ƒà·‘à¶¯à·“ à¶‡à¶­à¶­à·Š à¶¶à·à¶ à·Š à¶´à·Šâ€à¶»à¶¸à·à¶«à¶º à¶±à·’à·€à·à¶»à¶¯à·’à·€ à¶ºà·à·€à¶­à·Šà¶šà·à¶½à·“à¶± à·€à·“ à¶±à·œà¶¸à·à¶­.",
        },
        "service-role": {
          title: "Admin key à¶…à·ƒà·Šà¶®à·à¶´à·’à¶­à¶ºà·’",
          body: "à¶±à·œ-à¶½à·œà¶œà·’à¶±à·Š à¶¸à·à¶¯à·’à¶½à·’à¶º à¶·à·à·€à·’à¶­à¶ºà¶§ .env.local à·€à·™à¶­ SUPABASE_SERVICE_ROLE_KEY à¶‘à¶šà·Š à¶šà¶»à¶±à·Šà¶±.",
        },
      }
    : {
        "product-fields": {
          title: "Missing product details",
          body: "Enter a product name before saving.",
        },
        "category-save": {
          title: "Default category could not be prepared",
          body: "The app could not prepare the default product category. Try again.",
        },
        "product-save": {
          title: "Product could not be saved",
          body: "Check the product, brand, or note values and try again.",
        },
        "batch-fields": {
          title: "Missing batch details",
          body: "Choose a product, enter the stock quantity, and set an expiry date.",
        },
        "batch-save": {
          title: "Batch could not be saved",
          body: "The stock batch failed to save. Check the MFD and expiry date values, then try again.",
        },
        "batch-edit-fields": {
          title: "Missing update details",
          body: "Enter a valid quantity and expiry date before updating the batch.",
        },
        "batch-edit-order": {
          title: "Date order is invalid",
          body: "The manufactured date cannot be later than the expiry date.",
        },
        "batch-edit-save": {
          title: "Batch update failed",
          body: "The batch details could not be updated right now. Please try again.",
        },
        "alert-refresh": {
          title: "Alerts could not be refreshed",
          body: "The app could not generate the latest expiry alerts right now. Try again in a moment.",
        },
        "alert-dismiss": {
          title: "Alert could not be dismissed",
          body: "That notification could not be updated right now. Try again.",
        },
        "remove-fields": {
          title: "Missing removal details",
          body: "Choose a batch, add the removed quantity, and select a reason.",
        },
        "remove-load": {
          title: "Batch could not be found",
          body: "Refresh the page and choose the batch again.",
        },
        "remove-too-much": {
          title: "Quantity is too high",
          body: "The removed quantity cannot be larger than the stock remaining in that batch.",
        },
        "remove-save": {
          title: "Removal log could not be saved",
          body: "The removal record failed to save. Please try again.",
        },
        "remove-update": {
          title: "Batch quantity was not updated",
          body: "The removal record was created but the batch count did not update correctly.",
        },
        "service-role": {
          title: "Admin key is missing",
          body: "Add SUPABASE_SERVICE_ROLE_KEY to .env.local to use the no-login version of this app.",
        },
      };

  const fallback = isSinhala
    ? {
        title: "à¶šà·Šâ€à¶»à·’à¶ºà·à·€ à¶…à·ƒà·à¶»à·Šà¶®à¶šà¶ºà·’",
        body: "à¶¯à¶­à·Šà¶­ à·ƒà·”à¶»à·à¶šà·“à¶¸à·šà¶¯à·“ à¶œà·à¶§à·…à·”à·€à¶šà·Š à·ƒà·’à¶¯à·”à·€à·’à¶º. à¶šà¶»à·”à¶«à·à¶šà¶» à¶±à·à·€à¶­ à¶‹à¶­à·Šà·ƒà·à·„ à¶šà¶»à¶±à·Šà¶±.",
      }
    : {
        title: "Action failed",
        body: "Something went wrong while saving your data. Please try again.",
      };

  return {
    tone: "warning" as const,
    ...(errorMessages[error] ?? fallback),
  };
}

function getBannerClasses(tone: "accent" | "warning") {
  return tone === "accent"
    ? "border-accent/20 bg-accent-soft text-foreground"
    : "border-warn/20 bg-warn-soft text-foreground";
}

function inputClassName() {
  return "w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-foreground outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/10";
}

function formatLocalizedDate(dateValue: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${dateValue}T00:00:00`));
}

function getScheduleDateParts(dateValue: string | null, locale: string) {
  const isSinhala = locale.startsWith("si");
  if (!dateValue) {
    return {
      day: "--",
      month: isSinhala ? "à¶±à·à¶­" : "N/A",
      weekday: "",
      fullDate: isSinhala ? "à¶šà¶½à·Š à¶‰à¶šà·”à¶­à·Š à¶¯à·’à¶±à¶ºà¶šà·Š à¶±à·à¶­" : "No expiry date",
    };
  }

  const parsedDate = new Date(`${dateValue}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return {
      day: "--",
      month: isSinhala ? "à¶±à·à¶­" : "N/A",
      weekday: "",
      fullDate: isSinhala ? "à¶…à·€à¶½à¶‚à¶œà·” à¶¯à·’à¶±à¶º" : "Invalid date",
    };
  }

  return {
    day: new Intl.DateTimeFormat(locale, { day: "2-digit" }).format(parsedDate),
    month: new Intl.DateTimeFormat(locale, { month: "short" }).format(parsedDate),
    weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }).format(parsedDate),
    fullDate: formatLocalizedDate(dateValue, locale),
  };
}

function getTimeLeftText(daysUntilExpiry: number, locale: UiLocale) {
  if (locale === "si") {
    if (daysUntilExpiry < 0) {
      return `à¶¯à·’à¶± ${Math.abs(daysUntilExpiry)}à¶šà¶§ à¶´à·™à¶» à¶šà¶½à·Š à¶‰à¶šà·”à¶­à·Š à·€à·’à¶º`;
    }

    if (daysUntilExpiry === 0) {
      return "à¶…à¶¯ à¶šà¶½à·Š à¶‰à¶šà·”à¶­à·Š à·€à·š";
    }

    if (daysUntilExpiry === 1) {
      return "à¶¯à·’à¶± 1à¶ºà·’ à¶‰à¶­à·’à¶»à·’";
    }

    return `à¶¯à·’à¶± ${daysUntilExpiry}à¶ºà·’ à¶‰à¶­à·’à¶»à·’`;
  }

  if (daysUntilExpiry < 0) {
    const dayCount = Math.abs(daysUntilExpiry);
    return `Expired ${dayCount} day${dayCount === 1 ? "" : "s"} ago`;
  }

  if (daysUntilExpiry === 0) {
    return "Expires today";
  }

  if (daysUntilExpiry === 1) {
    return "1 day left";
  }

  return `${daysUntilExpiry} days left`;
}

export default async function HomePage({ searchParams }: PageProps) {
  const params = (await searchParams) ?? {};
  const t = await getTranslations();
  const locale = t.locale as UiLocale;
  const isSinhala = locale === "si";
  const calendarLocale = isSinhala ? "si-LK" : "en-US";
  const dashboard = await getInventoryDashboard();
  const feedback = getFeedbackMessage(params, locale);
  const canEdit = dashboard.source === "live";
  const productSearch = (getParamValue(params, "product") ?? "").trim();
  const normalizedProductSearch = productSearch.toLocaleLowerCase(calendarLocale);
  const hasActiveSearch = normalizedProductSearch.length > 0;
  const matchesProductName = (value: string) =>
    value.toLocaleLowerCase(calendarLocale).includes(normalizedProductSearch);
  const visibleBatchStatus = hasActiveSearch
    ? dashboard.batchStatus.filter((batch) => matchesProductName(batch.name))
    : dashboard.batchStatus;
  const visibleAlerts = hasActiveSearch
    ? dashboard.alerts.filter((alert) => matchesProductName(alert.productName))
    : dashboard.alerts;
  const visibleUpcomingChecks = hasActiveSearch
    ? dashboard.upcomingChecks.filter((batch) => matchesProductName(batch.name))
    : dashboard.upcomingChecks;
  const hasProducts = dashboard.products.length > 0;
  const removableBatches = dashboard.batchStatus.filter((batch) => batch.quantity > 0);
  const brandOptions = Array.from(
    new Set(
      dashboard.products
        .map((product) => product.brand?.trim())
        .filter((brand): brand is string => Boolean(brand)),
    ),
  ).sort((left, right) => left.localeCompare(right));
  const today = new Date().toISOString().slice(0, 10);
  const pageText = {
    welcomeMessage: t.welcomeMessage,
    welcomeDetail: t.welcomeDetail,
    sourceLive: t.sourceLive,
    sourceDemo: t.sourceDemo,
    noLoginWarning: t.noLoginWarning,
    liveNoteTitle: t.liveNoteTitle,
    liveNoteBody: t.liveNoteBody,
    demoNoteTitle: t.demoNoteTitle,
    demoNoteBody: t.demoNoteBody,
    inventorySnapshot: t.inventorySnapshot,
    todayAtGlance: t.todayAtGlance,
    activeBatches: (count: number) =>
      locale === "si" ? `${t.activeBatchesLabel} ${count}` : `${count} ${t.activeBatchesLabel}`,
    snapshotDetail: t.snapshotDetail,
    searchLabel: t.searchLabel,
    searchPlaceholder: t.searchPlaceholder,
    searchButton: t.searchButton,
    clearSearch: t.clearSearch,
    searchResultCount: (count: number) => `${t.searchResultsLabel}: ${count}`,
    noSearchResults: t.noSearchResults,
    dueOn: t.dueOn,
    notificationCenter: t.alertCenter,
    notificationTitle: t.notificationCenterTitle,
    notificationBody: t.notificationCardBody,
    refreshAlerts: t.refreshAlerts,
    product: t.product,
    expiry: t.expires,
    timeLeft: t.timeLeft,
    noPendingAlerts: t.noAlerts,
    actions: t.actions,
    update: t.update,
    updateBatch: t.updateBatch,
    close: t.close,
    save: t.save,
    remove: t.remove,
    quickAddStock: t.quickAddStock,
    noteLabel: t.noteLabel,
    notePlaceholder: t.notePlaceholder,
    otherAddBrand: t.otherAddBrand,
    removeStock: t.removeStock,
    removeStockTitle: t.removeStockTitle,
    batch: t.batchLabel,
    selectBatch: t.selectBatch,
    noActiveBatchYet: t.noActiveBatchYet,
    removedQuantity: t.removedQuantity,
    reason: t.reasonLabel,
    reasonExpired: t.reasonExpired,
    reasonDamaged: t.reasonDamaged,
    reasonReturned: t.reasonReturned,
    reasonOther: t.reasonOther,
    notes: t.notesLabel,
    removalNotesPlaceholder: t.removalNotesPlaceholder,
    recordRemoval: t.recordRemoval,
    unitsLabel: t.unitsLabel,
  };
  const welcomeMessage = pageText.welcomeMessage;
  const welcomeDetail = pageText.welcomeDetail;
  const dashboardNoteTitle =
    locale === "si"
      ? dashboard.source === "live"
        ? pageText.liveNoteTitle
        : pageText.demoNoteTitle
      : dashboard.note.title;
  const dashboardNoteBody =
    locale === "si"
      ? dashboard.source === "live"
        ? pageText.liveNoteBody
        : pageText.demoNoteBody
      : dashboard.note.body;

  return (
    <div className="relative min-h-screen text-foreground">
      <div className="pointer-events-none absolute -top-20 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#f4d7b8]/45 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-52 h-64 w-64 rounded-full bg-[#cce8d4]/35 blur-3xl float-soft" />
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 py-6 sm:px-8 lg:px-10">
        <header className="enter-fade shine-card lift-card flex flex-col gap-5 rounded-4xl border border-border bg-[linear-gradient(130deg,rgba(255,251,245,0.96),rgba(248,241,229,0.9),rgba(242,233,221,0.86))] px-6 py-6 shadow-[0_18px_45px_rgba(52,43,28,0.09)] backdrop-blur sm:px-7">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-accent">
              Inventra
            </p>
            <h1 className="mt-2 font-(--font-display) text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Pemasiri Stores
            </h1>
            <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
              {welcomeMessage}
              <br />
              {welcomeDetail}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-border bg-background/90 px-3 py-2 text-sm text-muted">
                {dashboard.source === "live" ? pageText.sourceLive : pageText.sourceDemo}
              </span>
            </div>
            <LanguageSwitcherWrapper currentLanguage={t.locale} />
          </div>
        </header>

        <main className="mt-6 flex-1 space-y-6">
          <section
            className={`enter-fade enter-fade-delay-1 rounded-3xl border px-5 py-4 shadow-[0_16px_40px_rgba(52,43,28,0.06)] ${getBannerClasses(
              dashboard.note.tone,
            )}`}
          >
            <p className="text-sm font-semibold uppercase tracking-[0.24em]">
              {dashboardNoteTitle}
            </p>
            <p className="mt-2 max-w-4xl text-sm leading-7 text-muted">
              {dashboardNoteBody}
            </p>
            {dashboard.source === "live" ? (
              <p className="mt-2 text-xs leading-6 text-muted">
                {pageText.noLoginWarning}
              </p>
            ) : null}
          </section>

          {feedback ? (
            <section
              className={`enter-fade enter-fade-delay-2 rounded-3xl border px-5 py-4 shadow-[0_16px_40px_rgba(52,43,28,0.06)] ${getBannerClasses(
                feedback.tone,
              )}`}
            >
              <p className="text-sm font-semibold uppercase tracking-[0.24em]">
                {feedback.title}
              </p>
              <p className="mt-2 text-sm leading-7 text-muted">{feedback.body}</p>
            </section>
          ) : null}

          <section className="enter-fade enter-fade-delay-2 rounded-3xl border border-border bg-panel px-5 py-4 shadow-[0_16px_40px_rgba(52,43,28,0.06)]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-accent">
                  {pageText.searchLabel}
                </p>
                <p className="mt-2 text-sm text-muted">
                  {hasActiveSearch
                    ? pageText.searchResultCount(visibleBatchStatus.length + visibleAlerts.length)
                    : pageText.searchPlaceholder}
                </p>
              </div>
              <form method="GET" className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                <input
                  type="search"
                  name="product"
                  defaultValue={productSearch}
                  placeholder={pageText.searchPlaceholder}
                  className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm outline-none transition focus:border-accent sm:w-72"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-foreground px-4 py-2 text-sm font-semibold text-background transition hover:opacity-90"
                >
                  {pageText.searchButton}
                </button>
                {hasActiveSearch ? (
                  <Link
                    href="/"
                    className="rounded-xl border border-border px-4 py-2 text-sm font-semibold text-muted transition hover:border-accent hover:text-accent"
                  >
                    {pageText.clearSearch}
                  </Link>
                ) : null}
              </form>
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
            <article className="lift-card overflow-hidden rounded-4xl border border-border bg-panel-strong px-6 py-7 shadow-[0_24px_70px_rgba(55,44,30,0.1)]">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
                    {pageText.inventorySnapshot}
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                    {pageText.todayAtGlance}
                  </h2>
                </div>
                <span className="rounded-full bg-[#f1e4ce] px-3 py-1 text-sm font-semibold text-[#8a6232]">
                  {pageText.activeBatches(dashboard.batchStatus.length)}
                </span>
              </div>
              <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
                {pageText.snapshotDetail}
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                  label={t.expired}
                  value={`${dashboard.expiredCount}`}
                  detail={t.expiredDetail}
                  tone="danger"
                />
                <MetricCard
                  label={t.urgent}
                  value={`${dashboard.urgentCount}`}
                  detail={t.urgentDetail}
                  tone="warning"
                />
                <MetricCard
                  label={t.trackedStock}
                  value={`${dashboard.totalUnits}`}
                  detail={t.trackedStockDetail}
                  tone="accent"
                />
                <MetricCard
                  label={t.healthy}
                  value={`${dashboard.healthyCount}`}
                  detail={t.healthyDetail}
                  tone="safe"
                />
              </div>
            </article>

            <article className="lift-card rounded-4xl border border-[#cfdff6] bg-[linear-gradient(170deg,#f5f9ff,#e9f1ff)] px-6 py-6 text-[#13263e] shadow-[0_24px_70px_rgba(26,56,94,0.18)]">
              <p className="text-xs font-semibold uppercase tracking-[0.34em] text-[#2b5d92]">
                {t.todaysActionList}
              </p>
              <h3 className="mt-4 text-2xl font-semibold tracking-tight">
                {t.whatYourDad}
              </h3>
              {visibleUpcomingChecks.length > 0 ? (
                <ul className="mt-6 space-y-3">
                  {visibleUpcomingChecks.map((batch) => {
                    const scheduleDate = getScheduleDateParts(
                      batch.expiresOn,
                      calendarLocale,
                    );

                    return (
                      <li key={batch.id} className="rounded-2xl border border-[#c2d6f2] bg-white/85 px-3 py-3">
                        <div className="grid grid-cols-[4.25rem_1fr] items-start gap-3">
                          <div className="flex flex-col items-center rounded-xl border border-[#bfd3ef] bg-[#edf4ff] px-2 py-2 text-center">
                            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#3d6ea4]">
                              {scheduleDate.month}
                            </span>
                            <span className="mt-1 text-2xl font-semibold leading-none text-[#12325b]">
                              {scheduleDate.day}
                            </span>
                            <span className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[#5b7ca5]">
                              {scheduleDate.weekday}
                            </span>
                          </div>
                          <div>
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <p className="text-base font-semibold text-[#13263e]">
                                {batch.name}
                              </p>
                              <span
                                className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.15em] ${getExpiryToneClasses(
                                  batch.tone,
                                )}`}
                              >
                                {getTimeLeftText(batch.daysUntilExpiry, locale)}
                              </span>
                            </div>
                            <p className="mt-1 text-sm text-[#4a6486]">
                              {batch.brand ? `${batch.brand}, ` : ""}
                              {batch.quantity} {pageText.unitsLabel}, {t.mfd}{" "}
                              {formatBatchManufacturedDate(batch)}
                            </p>
                            <p className="mt-2 text-sm font-medium text-[#1f4470]">
                              {pageText.dueOn} {scheduleDate.fullDate}
                            </p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="mt-6 rounded-2xl border border-[#c2d6f2] bg-white/80 px-4 py-5 text-sm leading-7 text-[#4a6486]">
                  {hasActiveSearch ? pageText.noSearchResults : t.noUpcoming}
                </div>
              )}
            </article>
          </section>

          <section className="lift-card rounded-4xl border border-border bg-panel px-6 py-6 shadow-[0_20px_60px_rgba(59,48,32,0.08)]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
                  {pageText.notificationCenter}
                </p>
                <h3 className="mt-3 text-2xl font-semibold tracking-tight">
                  {pageText.notificationTitle}
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
                  {pageText.notificationBody}
                </p>
              </div>
              <form action={refreshAlertsAction}>
                <button
                  type="submit"
                  disabled={!canEdit}
                  className="rounded-2xl border border-border bg-background px-4 py-3 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
                >
                  {pageText.refreshAlerts}
                </button>
              </form>
            </div>

            {visibleAlerts.length > 0 ? (
              <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {visibleAlerts.map((alert) => (
                  <article
                    key={alert.id}
                    className="lift-card shine-card rounded-3xl border border-border bg-white/90 px-5 py-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${getExpiryToneClasses(
                          alert.tone,
                        )}`}
                      >
                        {getTimeLeftText(alert.daysUntilExpiry, locale)}
                      </span>
                      <form action={dismissAlertAction}>
                        <input type="hidden" name="alertId" value={alert.id} />
                        <button
                          type="submit"
                          className="rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted transition hover:border-accent hover:text-accent"
                        >
                          {t.dismiss}
                        </button>
                      </form>
                    </div>
                    <h4 className="mt-4 text-lg font-semibold text-foreground">
                      {alert.productName}
                    </h4>
                    <div className="mt-4 space-y-2 text-sm text-muted">
                      <p>
                        <span className="font-semibold text-foreground">
                          {pageText.expiry}:
                        </span>{" "}
                        {formatLocalizedDate(alert.expiresOn, calendarLocale)}
                      </p>
                      <p>
                        <span className="font-semibold text-foreground">
                          {pageText.timeLeft}:
                        </span>{" "}
                        {getTimeLeftText(alert.daysUntilExpiry, locale)}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-3xl border border-border bg-background/70 px-5 py-5 text-sm leading-7 text-muted">
                {hasActiveSearch ? pageText.noSearchResults : pageText.noPendingAlerts}
              </div>
            )}
          </section>

          <section className="grid gap-6">
            <article className="lift-card rounded-4xl border border-border bg-panel px-6 py-6 shadow-[0_20px_60px_rgba(59,48,32,0.08)]">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
                    {t.batches}
                  </p>
                  <h3 className="mt-3 text-2xl font-semibold tracking-tight">
                    {t.currentExpiry}
                  </h3>
                </div>
                <p className="max-w-md text-sm leading-6 text-muted">
                  {t.storeTheSame}
                </p>
              </div>

              <div className="mt-6 overflow-x-auto rounded-3xl border border-border bg-white/70 shadow-[0_10px_30px_rgba(53,43,29,0.08)]">
                <div className="min-w-[940px]">
                  <div className="grid grid-cols-[1.2fr_0.85fr_0.8fr_0.8fr_0.55fr_0.7fr_0.95fr] gap-3 bg-[linear-gradient(120deg,#f5efe3,#f0e2c7)] px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#7c5f34]">
                    <span>{t.product}</span>
                    <span>{t.brand}</span>
                    <span>{t.mfd}</span>
                    <span>{t.expires}</span>
                    <span>{t.stock}</span>
                    <span>{t.status}</span>
                    <span>{pageText.actions}</span>
                  </div>
                  <div className="divide-y divide-border/80 bg-white/90">
                    {visibleBatchStatus.length > 0 ? (
                      visibleBatchStatus.map((batch) => (
                        <div
                          key={batch.id}
                          className="px-4 py-4 transition hover:bg-[#fff9ef]"
                        >
                          <div className="grid grid-cols-[1.2fr_0.85fr_0.8fr_0.8fr_0.55fr_0.7fr_0.95fr] items-center gap-3 text-sm text-foreground">
                            <div>
                              <p className="font-semibold">{batch.name}</p>
                              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted">
                                {batch.category}
                              </p>
                            </div>
                            <span className="truncate text-muted">{batch.brand ?? t.noBrand}</span>
                            <span className="text-muted">
                              {formatBatchManufacturedDate(batch)}
                            </span>
                            <span className="text-muted">{formatBatchExpiry(batch)}</span>
                            <span className="font-semibold text-[#624b25]">{batch.quantity}</span>
                            <span
                              className={`inline-flex h-fit w-fit self-center justify-self-start rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] whitespace-nowrap ${getExpiryToneClasses(
                                batch.tone,
                              )}`}
                            >
                              {getTimeLeftText(batch.daysUntilExpiry, locale)}
                            </span>
                            <div className="space-y-2 self-start">
                              <button
                                type="button"
                                popoverTarget={`batch-update-${batch.id}`}
                                disabled={!canEdit}
                                className="w-full rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-accent transition hover:bg-accent-soft/40 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {pageText.update}
                              </button>
                              <div
                                id={`batch-update-${batch.id}`}
                                popover="auto"
                                className="w-[min(92vw,22rem)] rounded-2xl border border-border bg-panel p-4 shadow-[0_22px_60px_rgba(52,43,28,0.22)] backdrop:bg-black/25"
                              >
                                <div className="mb-3 flex items-center justify-between gap-3">
                                  <p className="text-sm font-semibold text-foreground">
                                    {pageText.updateBatch}
                                  </p>
                                  <button
                                    type="button"
                                    popoverTarget={`batch-update-${batch.id}`}
                                    popoverTargetAction="hide"
                                    className="rounded-lg border border-border px-2 py-1 text-xs font-semibold text-muted transition hover:border-accent hover:text-accent"
                                  >
                                    {pageText.close}
                                  </button>
                                </div>

                                <form action={updateBatchAction} className="space-y-2">
                                  <input type="hidden" name="batchId" value={batch.id} />
                                  <label className="flex flex-col gap-1 text-xs font-medium text-muted">
                                    {t.quantity}
                                    <input
                                      name="quantity"
                                      type="number"
                                      min="1"
                                      defaultValue={batch.quantity}
                                      className="rounded-lg border border-border bg-white px-2.5 py-2 text-xs text-foreground outline-none transition focus:border-accent"
                                    />
                                  </label>
                                  <label className="flex flex-col gap-1 text-xs font-medium text-muted">
                                    {t.mfd}
                                    <input
                                      name="manufacturedOn"
                                      type="date"
                                      defaultValue={batch.manufacturedOn ?? ""}
                                      className="rounded-lg border border-border bg-white px-2.5 py-2 text-xs text-foreground outline-none transition focus:border-accent"
                                    />
                                  </label>
                                  <label className="flex flex-col gap-1 text-xs font-medium text-muted">
                                    {t.expires}
                                    <input
                                      name="expiresOn"
                                      type="date"
                                      defaultValue={batch.expiresOn ?? ""}
                                      className="rounded-lg border border-border bg-white px-2.5 py-2 text-xs text-foreground outline-none transition focus:border-accent"
                                      required
                                    />
                                  </label>
                                  <button
                                    type="submit"
                                    disabled={!canEdit}
                                    className="mt-1 w-full rounded-lg bg-foreground px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                  >
                                    {pageText.save}
                                  </button>
                                </form>
                              </div>

                              <form action={archiveBatchAction}>
                                <input type="hidden" name="batchId" value={batch.id} />
                                <button
                                  type="submit"
                                  disabled={!canEdit}
                                  className="w-full rounded-xl border border-danger/30 bg-danger-soft px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-danger transition hover:border-danger disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  {pageText.remove}
                                </button>
                              </form>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-6 text-sm leading-7 text-muted">
                        {hasActiveSearch ? pageText.noSearchResults : t.noActiveBatches}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </article>
          </section>

          <section className="grid gap-6 xl:grid-cols-3">
            <article className="lift-card rounded-4xl border border-border bg-panel px-6 py-6 shadow-[0_20px_60px_rgba(59,48,32,0.08)]">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
                {t.quickAdd}
              </p>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight">
                {t.createMainProduct}
              </h3>
              <form action={createProductAction} className="mt-5 space-y-4">
                <fieldset
                  disabled={!canEdit}
                  className="space-y-4 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <FormField label={t.productName} htmlFor="product-name">
                    <input
                      id="product-name"
                      name="name"
                      type="text"
                      className={inputClassName()}
                      placeholder="Milk Powder 400g"
                    />
                  </FormField>

                  <SelectOrCreateTextField
                    name="brand"
                    label={t.productBrand}
                    selectId="brand"
                    values={brandOptions}
                    inputClassName={inputClassName()}
                    placeholder="Anchor"
                    emptyOptionLabel={t.noBrandLeave}
                    otherOptionLabel={pageText.otherAddBrand}
                  />

                  <FormField label={pageText.noteLabel} htmlFor="notes">
                    <textarea
                      id="notes"
                      name="notes"
                      rows={3}
                      className={inputClassName()}
                      placeholder={pageText.notePlaceholder}
                    />
                  </FormField>

                  <button
                    type="submit"
                    className="w-full rounded-2xl bg-foreground px-4 py-3 text-sm font-semibold text-background transition hover:opacity-90"
                  >
                    {t.addProduct}
                  </button>
                </fieldset>
              </form>
            </article>

            <article className="lift-card rounded-4xl border border-border bg-panel px-6 py-6 shadow-[0_20px_60px_rgba(59,48,32,0.08)]">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
                {pageText.quickAddStock}
              </p>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight">
                {t.recordStock}
              </h3>
              <form action={createBatchAction} className="mt-5 space-y-4">
                <fieldset
                  disabled={!canEdit || !hasProducts}
                  className="space-y-4 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <FormField label={t.selectProduct} htmlFor="productId">
                    <select
                      id="productId"
                      name="productId"
                      defaultValue=""
                      className={inputClassName()}
                    >
                      <option value="" disabled>
                        {hasProducts ? t.selectProduct : t.addFirstProduct}
                      </option>
                      {dashboard.products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.brand ? `${product.name} (${product.brand})` : product.name}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField label={t.quantity} htmlFor="quantity">
                      <input
                        id="quantity"
                        name="quantity"
                        type="number"
                        min="1"
                        className={inputClassName()}
                        placeholder="24"
                      />
                    </FormField>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField label={t.manufactured} htmlFor="manufacturedOn">
                      <input
                        id="manufacturedOn"
                        name="manufacturedOn"
                        type="date"
                        defaultValue={today}
                        className={inputClassName()}
                      />
                    </FormField>
                    <FormField label={t.expiryDate} htmlFor="expiresOn">
                      <input
                        id="expiresOn"
                        name="expiresOn"
                        type="date"
                        className={inputClassName()}
                        required
                      />
                    </FormField>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-2xl bg-foreground px-4 py-3 text-sm font-semibold text-background transition hover:opacity-90"
                  >
                    {t.recordBatch}
                  </button>
                </fieldset>
              </form>
            </article>

            <article className="lift-card rounded-4xl border border-border bg-[#6d3620] px-6 py-6 text-white shadow-[0_20px_60px_rgba(109,54,32,0.2)]">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#ffd7bf]">
                {pageText.removeStock}
              </p>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight">
                {pageText.removeStockTitle}
              </h3>
              <form action={removeBatchStockAction} className="mt-5 space-y-4">
                <fieldset
                  disabled={!canEdit || removableBatches.length === 0}
                  className="space-y-4 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <FormField label={pageText.batch} htmlFor="batchId">
                    <select
                      id="batchId"
                      name="batchId"
                      defaultValue=""
                      className="w-full rounded-2xl border border-white/15 bg-white/8 px-4 py-3 text-sm text-white outline-none transition focus:border-white/30"
                    >
                      <option value="" disabled className="text-black">
                        {removableBatches.length > 0
                          ? pageText.selectBatch
                          : pageText.noActiveBatchYet}
                      </option>
                      {removableBatches.map((batch) => (
                        <option key={batch.id} value={batch.id} className="text-black">
                          {batch.name} / {batch.quantity} {pageText.unitsLabel} /{" "}
                          {t.mfd} {formatBatchManufacturedDate(batch)} / {t.expires}{" "}
                          {formatBatchExpiry(batch)}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField label={pageText.removedQuantity} htmlFor="removedQuantity">
                      <input
                        id="removedQuantity"
                        name="removedQuantity"
                        type="number"
                        min="1"
                        className="w-full rounded-2xl border border-white/15 bg-white/8 px-4 py-3 text-sm text-white outline-none transition focus:border-white/30"
                        placeholder="2"
                      />
                    </FormField>
                    <FormField label={pageText.reason} htmlFor="reason">
                      <select
                        id="reason"
                        name="reason"
                        defaultValue="expired"
                        className="w-full rounded-2xl border border-white/15 bg-white/8 px-4 py-3 text-sm text-white outline-none transition focus:border-white/30"
                      >
                        <option value="expired" className="text-black">
                          {pageText.reasonExpired}
                        </option>
                        <option value="damaged" className="text-black">
                          {pageText.reasonDamaged}
                        </option>
                        <option value="returned" className="text-black">
                          {pageText.reasonReturned}
                        </option>
                        <option value="other" className="text-black">
                          {pageText.reasonOther}
                        </option>
                      </select>
                    </FormField>
                  </div>

                  <FormField label={pageText.notes} htmlFor="removeNotes">
                    <textarea
                      id="removeNotes"
                      name="removeNotes"
                      rows={3}
                      className="w-full rounded-2xl border border-white/15 bg-white/8 px-4 py-3 text-sm text-white outline-none transition focus:border-white/30"
                      placeholder={pageText.removalNotesPlaceholder}
                    />
                  </FormField>

                  <button
                    type="submit"
                    className="w-full rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-[#6d3620] transition hover:opacity-90"
                  >
                    {pageText.recordRemoval}
                  </button>
                </fieldset>
              </form>
            </article>
          </section>

        </main>
      </div>
    </div>
  );
}




