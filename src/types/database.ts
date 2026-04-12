export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      alerts: {
        Row: {
          alert_date: string;
          alert_type: "14_days" | "7_days" | "4_days" | "1_day";
          batch_id: string;
          channel: "dashboard" | "email" | "sms" | "whatsapp";
          created_at: string;
          id: string;
          sent_at: string | null;
          status: "pending" | "sent" | "dismissed" | "failed";
        };
        Insert: {
          alert_date: string;
          alert_type: "14_days" | "7_days" | "4_days" | "1_day";
          batch_id: string;
          channel?: "dashboard" | "email" | "sms" | "whatsapp";
          created_at?: string;
          id?: string;
          sent_at?: string | null;
          status?: "pending" | "sent" | "dismissed" | "failed";
        };
        Update: {
          alert_date?: string;
          alert_type?: "14_days" | "7_days" | "4_days" | "1_day";
          batch_id?: string;
          channel?: "dashboard" | "email" | "sms" | "whatsapp";
          created_at?: string;
          id?: string;
          sent_at?: string | null;
          status?: "pending" | "sent" | "dismissed" | "failed";
        };
        Relationships: [
          {
            foreignKeyName: "alerts_batch_id_fkey";
            columns: ["batch_id"];
            isOneToOne: false;
            referencedRelation: "product_batches";
            referencedColumns: ["id"];
          },
        ];
      };
      categories: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          name: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      product_batches: {
        Row: {
          batch_code: string;
          created_at: string;
          expires_on: string | null;
          id: string;
          manufactured_on: string | null;
          product_id: string;
          quantity: number;
          status: "active" | "removed" | "sold_out";
          updated_at: string;
        };
        Insert: {
          batch_code: string;
          created_at?: string;
          expires_on?: string | null;
          id?: string;
          manufactured_on?: string | null;
          product_id: string;
          quantity: number;
          status?: "active" | "removed" | "sold_out";
          updated_at?: string;
        };
        Update: {
          batch_code?: string;
          created_at?: string;
          expires_on?: string | null;
          id?: string;
          manufactured_on?: string | null;
          product_id?: string;
          quantity?: number;
          status?: "active" | "removed" | "sold_out";
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_batches_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          brand: string | null;
          category_id: string;
          created_at: string;
          id: string;
          name: string;
          notes: string | null;
          updated_at: string;
        };
        Insert: {
          brand?: string | null;
          category_id: string;
          created_at?: string;
          id?: string;
          name: string;
          notes?: string | null;
          updated_at?: string;
        };
        Update: {
          brand?: string | null;
          category_id?: string;
          created_at?: string;
          id?: string;
          name?: string;
          notes?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          full_name: string;
          id: string;
          phone: string | null;
          role: "owner" | "manager" | "staff";
        };
        Insert: {
          created_at?: string;
          full_name: string;
          id: string;
          phone?: string | null;
          role?: "owner" | "manager" | "staff";
        };
        Update: {
          created_at?: string;
          full_name?: string;
          id?: string;
          phone?: string | null;
          role?: "owner" | "manager" | "staff";
        };
        Relationships: [];
      };
      removed_items: {
        Row: {
                    batch_id: string;
          created_at: string;
          id: string;
          notes: string | null;
          reason: "expired" | "damaged" | "returned" | "other";
          removed_by: string | null;
          removed_on: string;
          removed_quantity: number;
        };
        Insert: {
          batch_id: string;
          created_at?: string;
          id?: string;
          notes?: string | null;
          reason: "expired" | "damaged" | "returned" | "other";
          removed_by?: string | null;
          removed_on?: string;
          removed_quantity: number;
        };
        Update: {
          batch_id?: string;
          created_at?: string;
          id?: string;
          notes?: string | null;
          reason?: "expired" | "damaged" | "returned" | "other";
          removed_by?: string | null;
          removed_on?: string;
          removed_quantity?: number;
        };
        Relationships: [
          {
            foreignKeyName: "removed_items_batch_id_fkey";
            columns: ["batch_id"];
            isOneToOne: false;
            referencedRelation: "product_batches";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "removed_items_removed_by_fkey";
            columns: ["removed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      expiring_batches: {
        Row: {
          batch_code: string | null;
          batch_id: string | null;
          category_name: string | null;
          days_until_expiry: number | null;
          expires_on: string | null;
          expiry_status: string | null;
          manufactured_on: string | null;
          product_brand: string | null;
          product_name: string | null;
          quantity: number | null;
        };
      };
    };
    Functions: {
      is_inventory_member: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: never;
    CompositeTypes: never;
  };
};

