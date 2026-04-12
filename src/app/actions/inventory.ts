"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { syncDashboardAlerts } from "@/lib/alerts";
import { createAdminClient } from "@/lib/supabase/admin";

function getText(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value.trim() : "";
}

function getPositiveNumber(formData: FormData, key: string) {
  const value = Number.parseInt(getText(formData, key), 10);

  return Number.isFinite(value) && value > 0 ? value : null;
}

function getOptionalDate(formData: FormData, key: string) {
  const value = getText(formData, key);

  return value || null;
}

function isDateValue(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function createGeneratedBatchCode() {
  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replaceAll("-", "");
  const timePart = `${now.getHours().toString().padStart(2, "0")}${now
    .getMinutes()
    .toString()
    .padStart(2, "0")}${now.getSeconds().toString().padStart(2, "0")}`;

  return `AUTO-${datePart}-${timePart}`;
}

function fail(error: string): never {
  redirect(`/?error=${error}`);
}

function getAdminClientOrFail() {
  try {
    return createAdminClient();
  } catch {
    fail("service-role");
  }
}

async function syncDashboardAlertsSafely() {
  try {
    await syncDashboardAlerts({ sendEmail: false, sendSms: false });
  } catch {
    // Inventory changes should still succeed if alert refresh needs a retry.
  }
}

async function resolveDefaultCategoryId(
  supabase: ReturnType<typeof createAdminClient>,
) {
  const defaultCategoryName = "General";
  const { data: existingCategory, error: existingCategoryError } = await supabase
    .from("categories")
    .select("id")
    .eq("name", defaultCategoryName)
    .maybeSingle();

  if (existingCategoryError) {
    fail("category-save");
  }

  if (existingCategory?.id) {
    return existingCategory.id;
  }

  const { data: createdCategory, error: createdCategoryError } = await supabase
    .from("categories")
    .insert({
      name: defaultCategoryName,
      description: "Auto-created category used by quick product add.",
    })
    .select("id")
    .single();

  if (!createdCategoryError && createdCategory?.id) {
    return createdCategory.id;
  }

  const { data: fallbackCategory, error: fallbackCategoryError } = await supabase
    .from("categories")
    .select("id")
    .eq("name", defaultCategoryName)
    .maybeSingle();

  if (fallbackCategoryError || !fallbackCategory?.id) {
    fail("category-save");
  }

  return fallbackCategory.id;
}

export async function createProductAction(formData: FormData) {
  const name = getText(formData, "name");

  if (!name) {
    fail("product-fields");
  }

  const supabase = getAdminClientOrFail();
  const categoryId = await resolveDefaultCategoryId(supabase);
  const { error } = await supabase.from("products").insert({
    category_id: categoryId,
    name,
    brand: getText(formData, "brand") || null,
    notes: getText(formData, "notes") || null,
  });

  if (error) {
    fail("product-save");
  }

  revalidatePath("/");
  redirect("/?status=product-created");
}

export async function createBatchAction(formData: FormData) {
  const productId = getText(formData, "productId");
  const quantity = getPositiveNumber(formData, "quantity");
  const expiresOn = getText(formData, "expiresOn");

  if (!productId || !quantity || !expiresOn) {
    fail("batch-fields");
  }

  const supabase = getAdminClientOrFail();
  const { error } = await supabase.from("product_batches").insert({
    product_id: productId,
    batch_code: createGeneratedBatchCode(),
    quantity,
    manufactured_on: getText(formData, "manufacturedOn") || null,
    expires_on: expiresOn,
  });

  if (error) {
    fail("batch-save");
  }

  await syncDashboardAlertsSafely();

  revalidatePath("/");
  redirect("/?status=batch-created");
}

export async function updateBatchAction(formData: FormData) {
  const batchId = getText(formData, "batchId");
  const quantity = getPositiveNumber(formData, "quantity");
  const manufacturedOn = getOptionalDate(formData, "manufacturedOn");
  const expiresOn = getText(formData, "expiresOn");

  if (!batchId || !quantity || !expiresOn || !isDateValue(expiresOn)) {
    fail("batch-edit-fields");
  }

  if (manufacturedOn && !isDateValue(manufacturedOn)) {
    fail("batch-edit-fields");
  }

  if (manufacturedOn && manufacturedOn > expiresOn) {
    fail("batch-edit-order");
  }

  const supabase = getAdminClientOrFail();
  const { error } = await supabase
    .from("product_batches")
    .update({
      quantity,
      manufactured_on: manufacturedOn,
      expires_on: expiresOn,
      status: quantity === 0 ? "removed" : "active",
    })
    .eq("id", batchId);

  if (error) {
    fail("batch-edit-save");
  }

  await syncDashboardAlertsSafely();

  revalidatePath("/");
  redirect("/?status=batch-updated");
}

export async function archiveBatchAction(formData: FormData) {
  const batchId = getText(formData, "batchId");

  if (!batchId) {
    fail("remove-fields");
  }

  const supabase = getAdminClientOrFail();
  const { data: batch, error: batchError } = await supabase
    .from("product_batches")
    .select("id,quantity")
    .eq("id", batchId)
    .single();

  if (batchError || !batch) {
    fail("remove-load");
  }

  if (batch.quantity > 0) {
    const { error: removeError } = await supabase.from("removed_items").insert({
      batch_id: batchId,
      removed_quantity: batch.quantity,
      reason: "other",
      notes: "Removed from expiry table quick action.",
    });

    if (removeError) {
      fail("remove-save");
    }
  }

  const { error: updateError } = await supabase
    .from("product_batches")
    .update({
      quantity: 0,
      status: "removed",
    })
    .eq("id", batchId);

  if (updateError) {
    fail("remove-update");
  }

  await syncDashboardAlertsSafely();

  revalidatePath("/");
  redirect("/?status=batch-archived");
}

export async function removeBatchStockAction(formData: FormData) {
  const batchId = getText(formData, "batchId");
  const removedQuantity = getPositiveNumber(formData, "removedQuantity");
  const reason = getText(formData, "reason");

  if (!batchId || !removedQuantity || !reason) {
    fail("remove-fields");
  }

  const supabase = getAdminClientOrFail();
  const { data: batch, error: batchError } = await supabase
    .from("product_batches")
    .select("id,quantity")
    .eq("id", batchId)
    .single();

  if (batchError || !batch) {
    fail("remove-load");
  }

  if (removedQuantity > batch.quantity) {
    fail("remove-too-much");
  }

  const { error: removeError } = await supabase.from("removed_items").insert({
    batch_id: batchId,
    removed_quantity: removedQuantity,
    reason: reason as "expired" | "damaged" | "returned" | "other",
    notes: getText(formData, "removeNotes") || null,
  });

  if (removeError) {
    fail("remove-save");
  }

  const nextQuantity = batch.quantity - removedQuantity;
  const { error: updateError } = await supabase
    .from("product_batches")
    .update({
      quantity: nextQuantity,
      status: nextQuantity === 0 ? "removed" : "active",
    })
    .eq("id", batchId);

  if (updateError) {
    fail("remove-update");
  }

  await syncDashboardAlertsSafely();

  revalidatePath("/");
  redirect("/?status=batch-removed");
}

export async function refreshAlertsAction() {
  getAdminClientOrFail();
  let emailFailed = 0;

  try {
    const result = await syncDashboardAlerts({ sendEmail: true, sendSms: false });
    emailFailed = result.emailFailed;
  } catch {
    fail("alert-refresh");
  }

  revalidatePath("/");
  const warningParam = emailFailed > 0 ? `&emailFailed=${emailFailed}` : "";
  redirect(`/?status=alerts-refreshed${warningParam}`);
}

export async function dismissAlertAction(formData: FormData) {
  const alertId = getText(formData, "alertId");

  if (!alertId) {
    fail("alert-dismiss");
  }

  const supabase = getAdminClientOrFail();
  const { error } = await supabase
    .from("alerts")
    .update({ status: "dismissed" })
    .eq("id", alertId);

  if (error) {
    fail("alert-dismiss");
  }

  revalidatePath("/");
  redirect("/?status=alert-dismissed");
}
