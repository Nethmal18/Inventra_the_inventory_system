import {
  getDashboardAlerts,
  syncDashboardAlerts,
  type DashboardAlert,
} from "@/lib/alerts";
import { demoBatches, shopCategories } from "@/lib/demo-data";
import {
  formatExpiryDate,
  getExpiryLabel,
  getExpiryStatus,
  getExpiryTone,
  getDaysUntilExpiry,
  type ExpiryTone,
} from "@/lib/expiry";
import { createAdminClient, hasSupabaseAdminAccess } from "@/lib/supabase/admin";

type RawCategoryRow = {
  id: string;
  name: string;
  description: string | null;
};

type RawProductRow = {
  id: string;
  name: string;
  brand: string | null;
  category_id: string;
  notes: string | null;
};

type RawBatchRow = {
  id: string;
  batch_code: string;
  quantity: number;
  manufactured_on: string | null;
  expires_on: string | null;
  status: "active" | "removed" | "sold_out";
  product_id: string;
  products: {
    id: string;
    name: string;
    brand: string | null;
    category_id: string;
    categories: {
      id: string;
      name: string;
    } | null;
  } | null;
};

export type InventoryCategory = {
  id?: string;
  name: string;
  description: string;
  itemCount: number;
};

export type InventoryProductOption = {
  id: string;
  name: string;
  brand: string | null;
  notes: string | null;
};

export type InventoryBatch = {
  id: string;
  name: string;
  brand: string | null;
  category: string;
  quantity: number;
  manufacturedOn: string | null;
  expiresOn: string | null;
  tone: ExpiryTone;
  label: string;
  status: string;
  daysUntilExpiry: number;
};

export type InventoryDashboard = {
  source: "live" | "demo";
  note: {
    title: string;
    body: string;
    tone: "accent" | "warning";
  };
  alerts: DashboardAlert[];
  categories: InventoryCategory[];
  products: InventoryProductOption[];
  batchStatus: InventoryBatch[];
  upcomingChecks: InventoryBatch[];
  expiredCount: number;
  urgentCount: number;
  healthyCount: number;
  totalUnits: number;
};

function getBatchPresentation(expiryDate: string | null) {
  if (!expiryDate) {
    return {
      daysUntilExpiry: Number.POSITIVE_INFINITY,
      tone: "safe" as const,
      label: "No expiry",
      status: "healthy",
    };
  }

  const daysUntilExpiry = getDaysUntilExpiry(expiryDate);
  const tone = getExpiryTone(daysUntilExpiry);

  return {
    daysUntilExpiry,
    tone,
    label: getExpiryLabel(daysUntilExpiry),
    status: getExpiryStatus(daysUntilExpiry),
  };
}

function buildDashboardSnapshot(
  source: "live" | "demo",
  categories: InventoryCategory[],
  products: InventoryProductOption[],
  batchStatus: InventoryBatch[],
  alerts: DashboardAlert[],
  note: InventoryDashboard["note"],
): InventoryDashboard {
  const expiredCount = batchStatus.filter((batch) => batch.tone === "danger").length;
  const urgentCount = batchStatus.filter((batch) => batch.tone === "warning").length;
  const healthyCount = batchStatus.filter((batch) => batch.tone === "safe").length;
  const totalUnits = batchStatus.reduce((sum, batch) => sum + batch.quantity, 0);
  const upcomingChecks = batchStatus
    .filter((batch) => batch.daysUntilExpiry <= 30)
    .sort((left, right) => left.daysUntilExpiry - right.daysUntilExpiry)
    .slice(0, 5);

  return {
    source,
    note,
    alerts,
    categories,
    products,
    batchStatus,
    upcomingChecks,
    expiredCount,
    urgentCount,
    healthyCount,
    totalUnits,
  };
}

function buildDemoDashboard(reason?: string) {
  const categories = shopCategories.map((category) => ({
    name: category.name,
    description: category.description,
    itemCount: category.itemCount,
  }));

  const batchStatus = demoBatches.map((batch) => {
    const presentation = getBatchPresentation(batch.expiresOn);

    return {
      id: batch.id,
      name: batch.name,
      brand: batch.brand,
      category: batch.category,
      quantity: batch.quantity,
      manufacturedOn: batch.manufacturedOn,
      expiresOn: batch.expiresOn,
      ...presentation,
    };
  });

  const products = demoBatches.map((batch) => ({
    id: batch.id,
    name: batch.name,
    brand: batch.brand,
    notes: null,
  }));

  return buildDashboardSnapshot("demo", categories, products, batchStatus, [], {
    title: "Demo mode is on",
    body:
      reason ??
      "Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.local, then the dashboard will switch to your live inventory data.",
    tone: "warning",
  });
}

function formatLiveCategories(
  categories: RawCategoryRow[],
  products: RawProductRow[],
): InventoryCategory[] {
  return categories.map((category) => ({
    id: category.id,
    name: category.name,
    description: category.description ?? "No description yet.",
    itemCount: products.filter((product) => product.category_id === category.id).length,
  }));
}

function formatLiveProducts(products: RawProductRow[]): InventoryProductOption[] {
  return products.map((product) => ({
    id: product.id,
    name: product.name,
    brand: product.brand,
    notes: product.notes,
  }));
}

function formatLiveBatches(rows: RawBatchRow[]): InventoryBatch[] {
  return rows.map((row) => {
    const presentation = getBatchPresentation(row.expires_on);
    const product = row.products;
    const category = product?.categories;

    return {
      id: row.id,
      name: product?.name ?? "Unnamed product",
      brand: product?.brand ?? null,
      category: category?.name ?? "Uncategorized",
      quantity: row.quantity,
      manufacturedOn: row.manufactured_on,
      expiresOn: row.expires_on,
      ...presentation,
    };
  });
}

export function formatBatchExpiry(batch: InventoryBatch) {
  return batch.expiresOn ? formatExpiryDate(batch.expiresOn) : "No expiry date";
}

export function formatBatchManufacturedDate(batch: InventoryBatch) {
  return batch.manufacturedOn
    ? formatExpiryDate(batch.manufacturedOn)
    : "MFD not set";
}

export async function getInventoryDashboard(): Promise<InventoryDashboard> {
  if (!hasSupabaseAdminAccess()) {
    return buildDemoDashboard();
  }

  try {
    const supabase = createAdminClient();
    let alerts: DashboardAlert[] = [];
    let alertNote: string | null = null;

    try {
      const syncResult = await syncDashboardAlerts({
        sendEmail: false,
        sendSms: false,
      });
      if (syncResult.emailFailed > 0) {
        alertNote =
          "In-app alerts are updated, but some email notifications failed. Check your SMTP host, login, and sender configuration.";
      }
      alerts = await getDashboardAlerts();
    } catch {
      alertNote =
        "Inventory is live, but the alert center could not refresh right now.";
    }

    const [categoryResult, productResult, batchResult] = await Promise.all([
      supabase.from("categories").select("id,name,description").order("name"),
      supabase
        .from("products")
        .select("id,name,brand,category_id,notes")
        .order("name"),
      supabase
        .from("product_batches")
        .select(
          "id,batch_code,quantity,manufactured_on,expires_on,status,product_id,products(id,name,brand,category_id,categories(id,name))",
        )
        .eq("status", "active")
        .order("expires_on", { ascending: true }),
    ]);

    if (categoryResult.error || productResult.error || batchResult.error) {
      throw new Error("Failed to load inventory data from Supabase.");
    }

    const categories = formatLiveCategories(
      (categoryResult.data ?? []) as RawCategoryRow[],
      (productResult.data ?? []) as RawProductRow[],
    );
    const products = formatLiveProducts(
      (productResult.data ?? []) as RawProductRow[],
    );
    const batchStatus = formatLiveBatches(
      (batchResult.data ?? []) as unknown as RawBatchRow[],
    );

    const body =
      batchStatus.length === 0
        ? "Your Supabase database is connected. Start by adding a product and then record its first stock batch." +
          (alertNote ? ` ${alertNote}` : "")
        : `${alerts.length} alert${alerts.length === 1 ? "" : "s"} ready for review across ${batchStatus.length} active batches.` +
          (alertNote ? ` ${alertNote}` : "");

    return buildDashboardSnapshot("live", categories, products, batchStatus, alerts, {
      title: "Live inventory mode",
      body,
      tone: alertNote ? "warning" : "accent",
    });
  } catch {
    return buildDemoDashboard(
      "The app could not load live inventory data, so it fell back to demo data. Check your Supabase keys and make sure the SQL schema has been run.",
    );
  }
}
