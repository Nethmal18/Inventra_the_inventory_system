export type ExpiryTone = "danger" | "warning" | "watch" | "safe";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function getDaysUntilExpiry(expiryDate: string, now = new Date()) {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const expires = new Date(expiryDate);
  expires.setHours(0, 0, 0, 0);

  return Math.ceil((expires.getTime() - today.getTime()) / MS_PER_DAY);
}

export function getExpiryTone(daysUntilExpiry: number): ExpiryTone {
  if (daysUntilExpiry < 0) {
    return "danger";
  }

  if (daysUntilExpiry <= 7) {
    return "warning";
  }

  if (daysUntilExpiry <= 30) {
    return "watch";
  }

  return "safe";
}

export function getExpiryStatus(daysUntilExpiry: number) {
  switch (getExpiryTone(daysUntilExpiry)) {
    case "danger":
      return "expired";
    case "warning":
      return "urgent";
    case "watch":
      return "watch";
    default:
      return "healthy";
  }
}

export function getExpiryLabel(daysUntilExpiry: number) {
  if (daysUntilExpiry < 0) {
    return "Expired";
  }

  if (daysUntilExpiry === 0) {
    return "Today";
  }

  if (daysUntilExpiry <= 7) {
    return `${daysUntilExpiry} days`;
  }

  if (daysUntilExpiry <= 30) {
    return "This month";
  }

  return "Safe";
}

export function formatExpiryDate(expiryDate: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(expiryDate));
}

export function getExpiryToneClasses(tone: ExpiryTone, inverted = false) {
  const classes = {
    danger: inverted
      ? "bg-[#592c22] text-[#ffcab7]"
      : "bg-danger-soft text-danger",
    warning: inverted
      ? "bg-[#5c4b1b] text-[#ffe6a3]"
      : "bg-warn-soft text-warn",
    watch: inverted
      ? "bg-[#21483f] text-[#bfe8d5]"
      : "bg-accent-soft text-accent",
    safe: inverted
      ? "bg-[#173c29] text-[#c6f0d3]"
      : "bg-safe-soft text-safe",
  };

  return classes[tone];
}
