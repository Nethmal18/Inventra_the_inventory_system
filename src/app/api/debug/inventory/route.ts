import { createAdminClient, hasSupabaseAdminAccess } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import { requireAdminApiKey } from "@/lib/api-auth";

export async function GET(request: Request) {
  const unauthorizedResponse = requireAdminApiKey(request);

  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  if (!hasSupabaseAdminAccess()) {
    return NextResponse.json(
      { error: "Supabase admin access required" },
      { status: 401 }
    );
  }

  try {
    const supabase = createAdminClient();

    const [categories, products, batches, batchesWithProducts] = await Promise.all([
      supabase.from("categories").select("*"),
      supabase.from("products").select("*"),
      supabase.from("product_batches").select("*"),
      supabase
        .from("product_batches")
        .select(
          "id,batch_code,quantity,manufactured_on,expires_on,status,product_id,products(id,name,brand,category_id,categories(id,name))",
        )
        .eq("status", "active"),
    ]);

    return NextResponse.json({
      categories: {
        count: categories.data?.length ?? 0,
        data: categories.data,
        error: categories.error,
      },
      products: {
        count: products.data?.length ?? 0,
        data: products.data,
        error: products.error,
      },
      batches: {
        count: batches.data?.length ?? 0,
        data: batches.data,
        error: batches.error,
      },
      batchesWithProducts: {
        count: batchesWithProducts.data?.length ?? 0,
        data: batchesWithProducts.data,
        error: batchesWithProducts.error,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
