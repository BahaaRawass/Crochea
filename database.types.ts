export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      CartItems: {
        Row: {
          created_at: string
          custom: Json | null
          id: number
          product_id: number | null
          quantity: number
          selected: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          custom?: Json | null
          id?: never
          product_id?: number | null
          quantity?: number
          selected?: boolean
          user_id?: string
        }
        Update: {
          created_at?: string
          custom?: Json | null
          id?: never
          product_id?: number | null
          quantity?: number
          selected?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "CartItems_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "Products"
            referencedColumns: ["id"]
          },
        ]
      }
      Categories: {
        Row: {
          id: number
          name: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      conversations: {
        Row: {
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      FeaturedProducts: {
        Row: {
          id: number
          position: number
          product_id: number
          section: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          position: number
          product_id: number
          section: string
        }
        Update: {
          id?: number
          position?: number
          product_id?: number
          section?: string
        }
        Relationships: [
          {
            foreignKeyName: "FeaturedProducts_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "Products"
            referencedColumns: ["id"]
          },
        ]
      }
      HomeCategoryTiles: {
        Row: {
          category_id: number | null
          id: number
          image: string
          link: string | null
          position: number
          title: string
        }
        ComputedFields: never
        Insert: {
          category_id?: number | null
          id?: number
          image: string
          link?: string | null
          position: number
          title: string
        }
        Update: {
          category_id?: number | null
          id?: number
          image?: string
          link?: string | null
          position?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "HomeCategoryTiles_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "Categories"
            referencedColumns: ["id"]
          },
        ]
      }
      LibraryDesigns: {
        Row: {
          colors: NonNullable<Json>
          created_at: string
          creator_name: string
          description: string | null
          elements: string | null
          id: number
          image: string
          is_public: boolean
          kind: string
          ordered: boolean
          product_id: number | null
          prompt: string | null
          size: string | null
          title: string
          user_id: string | null
          yarn: string | null
        }
        ComputedFields: never
        Insert: {
          colors?: NonNullable<Json>
          created_at?: string
          creator_name?: string
          description?: string | null
          elements?: string | null
          id?: never
          image: string
          is_public?: boolean
          kind: string
          ordered?: boolean
          product_id?: number | null
          prompt?: string | null
          size?: string | null
          title: string
          user_id?: string | null
          yarn?: string | null
        }
        Update: {
          colors?: NonNullable<Json>
          created_at?: string
          creator_name?: string
          description?: string | null
          elements?: string | null
          id?: never
          image?: string
          is_public?: boolean
          kind?: string
          ordered?: boolean
          product_id?: number | null
          prompt?: string | null
          size?: string | null
          title?: string
          user_id?: string | null
          yarn?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "LibraryDesigns_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "Products"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          attempt_id: string | null
          content: string
          conversation_id: string
          created_at: string
          id: number
          image_description: string | null
          image_number: number | null
          image_path: string | null
          lease_until: string | null
          request_id: string
          role: string
          source_image_number: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_id?: string | null
          content: string
          conversation_id: string
          created_at?: string
          id?: never
          image_description?: string | null
          image_number?: number | null
          image_path?: string | null
          lease_until?: string | null
          request_id: string
          role: string
          source_image_number?: number | null
          user_id: string
        }
        Update: {
          attempt_id?: string | null
          content?: string
          conversation_id?: string
          created_at?: string
          id?: never
          image_description?: string | null
          image_number?: number | null
          image_path?: string | null
          lease_until?: string | null
          request_id?: string
          role?: string
          source_image_number?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_user_id_fkey"
            columns: ["conversation_id", "user_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      Products: {
        Row: {
          care: string | null
          category_id: number | null
          colors: NonNullable<Json>
          created_at: string
          customizable: boolean
          customization: string | null
          description: string | null
          dimensions: string | null
          hook_size: string | null
          id: number
          images: string[]
          in_stock: boolean
          making_time: string | null
          model_ios_url: string | null
          model_url: string | null
          name: string
          price: number | null
          stitches: string[]
          weight_grams: number | null
          yarn: string | null
          yarn_weight: string | null
        }
        ComputedFields: never
        Insert: {
          care?: string | null
          category_id?: number | null
          colors?: NonNullable<Json>
          created_at?: string
          customizable?: boolean
          customization?: string | null
          description?: string | null
          dimensions?: string | null
          hook_size?: string | null
          id?: number
          images: string[]
          in_stock?: boolean
          making_time?: string | null
          model_ios_url?: string | null
          model_url?: string | null
          name: string
          price?: number | null
          stitches?: string[]
          weight_grams?: number | null
          yarn?: string | null
          yarn_weight?: string | null
        }
        Update: {
          care?: string | null
          category_id?: number | null
          colors?: NonNullable<Json>
          created_at?: string
          customizable?: boolean
          customization?: string | null
          description?: string | null
          dimensions?: string | null
          hook_size?: string | null
          id?: number
          images?: string[]
          in_stock?: boolean
          making_time?: string | null
          model_ios_url?: string | null
          model_url?: string | null
          name?: string
          price?: number | null
          stitches?: string[]
          weight_grams?: number | null
          yarn?: string | null
          yarn_weight?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "Products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "Categories"
            referencedColumns: ["id"]
          },
        ]
      }
      Reviews: {
        Row: {
          avatar: string | null
          body: string | null
          created_at: string
          headline: string
          id: number
          is_featured: boolean
          rating: number
          reviewer_name: string
        }
        ComputedFields: never
        Insert: {
          avatar?: string | null
          body?: string | null
          created_at?: string
          headline: string
          id?: number
          is_featured?: boolean
          rating: number
          reviewer_name: string
        }
        Update: {
          avatar?: string | null
          body?: string | null
          created_at?: string
          headline?: string
          id?: number
          is_featured?: boolean
          rating?: number
          reviewer_name?: string
        }
        Relationships: []
      }
      ShopShowcase: {
        Row: {
          category_id: number | null
          id: number
          image: string | null
          position: number
          product_id: number
          section: string
        }
        ComputedFields: never
        Insert: {
          category_id?: number | null
          id?: number
          image?: string | null
          position: number
          product_id: number
          section: string
        }
        Update: {
          category_id?: number | null
          id?: number
          image?: string | null
          position?: number
          product_id?: number
          section?: string
        }
        Relationships: [
          {
            foreignKeyName: "ShopShowcase_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "Categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ShopShowcase_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "Products"
            referencedColumns: ["id"]
          },
        ]
      }
      Users: {
        Row: {
          created_at: string
          display_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
        }
        Relationships: []
      }
      WishlistItems: {
        Row: {
          created_at: string
          product_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          product_id: number
          user_id?: string
        }
        Update: {
          created_at?: string
          product_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "WishlistItems_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "Products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      begin_chat_turn: {
        Args: { p_conversation?: string; p_message: string; p_request: string }
        Returns: Json
      }
      finish_chat_turn: {
        Args: {
          p_attempt: string
          p_description?: string
          p_path?: string
          p_reply: string
          p_request: string
          p_source?: number
          p_user: string
        }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
