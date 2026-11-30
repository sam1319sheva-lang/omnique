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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      bookings: {
        Row: {
          capster_id: string
          catatan: string | null
          created_at: string
          id: string
          jam_booking: string
          outlet_id: string
          service_id: string
          status: string
          tanggal_booking: string
          total_harga: number
          user_id: string
        }
        Insert: {
          capster_id: string
          catatan?: string | null
          created_at?: string
          id?: string
          jam_booking: string
          outlet_id: string
          service_id: string
          status?: string
          tanggal_booking: string
          total_harga?: number
          user_id: string
        }
        Update: {
          capster_id?: string
          catatan?: string | null
          created_at?: string
          id?: string
          jam_booking?: string
          outlet_id?: string
          service_id?: string
          status?: string
          tanggal_booking?: string
          total_harga?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_capster_id_fkey"
            columns: ["capster_id"]
            isOneToOne: false
            referencedRelation: "capsters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_outlet_id_fkey"
            columns: ["outlet_id"]
            isOneToOne: false
            referencedRelation: "outlets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      capster_schedules: {
        Row: {
          capster_id: string
          id: string
          jam_mulai: string
          jam_selesai: string
          tanggal: string
          tersedia: boolean
        }
        Insert: {
          capster_id: string
          id?: string
          jam_mulai: string
          jam_selesai: string
          tanggal: string
          tersedia?: boolean
        }
        Update: {
          capster_id?: string
          id?: string
          jam_mulai?: string
          jam_selesai?: string
          tanggal?: string
          tersedia?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "capster_schedules_capster_id_fkey"
            columns: ["capster_id"]
            isOneToOne: false
            referencedRelation: "capsters"
            referencedColumns: ["id"]
          },
        ]
      }
      capsters: {
        Row: {
          created_at: string
          id: string
          nama_capster: string
          no_hp: string
          outlet_id: string
          status: string
        }
        Insert: {
          created_at?: string
          id?: string
          nama_capster: string
          no_hp: string
          outlet_id: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          nama_capster?: string
          no_hp?: string
          outlet_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "capsters_outlet_id_fkey"
            columns: ["outlet_id"]
            isOneToOne: false
            referencedRelation: "outlets"
            referencedColumns: ["id"]
          },
        ]
      }
      outlets: {
        Row: {
          alamat: string
          created_at: string
          id: string
          jam_buka: string
          jam_tutup: string
          nama_outlet: string
          no_telp: string
          status: string
        }
        Insert: {
          alamat: string
          created_at?: string
          id?: string
          jam_buka?: string
          jam_tutup?: string
          nama_outlet: string
          no_telp: string
          status?: string
        }
        Update: {
          alamat?: string
          created_at?: string
          id?: string
          jam_buka?: string
          jam_tutup?: string
          nama_outlet?: string
          no_telp?: string
          status?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
          nama: string
          no_hp: string
        }
        Insert: {
          created_at?: string
          email: string
          id: string
          nama: string
          no_hp: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          nama?: string
          no_hp?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          created_at: string
          deskripsi: string | null
          durasi_menit: number
          harga: number
          id: string
          nama_layanan: string
        }
        Insert: {
          created_at?: string
          deskripsi?: string | null
          durasi_menit: number
          harga: number
          id?: string
          nama_layanan: string
        }
        Update: {
          created_at?: string
          deskripsi?: string | null
          durasi_menit?: number
          harga?: number
          id?: string
          nama_layanan?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_capster_phones: {
        Args: never
        Returns: {
          id: string
          no_hp: string
        }[]
      }
      bookable_capsters: {
        Args: { _outlet: string }
        Returns: {
          id: string
          nama_capster: string
        }[]
      }
      capster_availability: {
        Args: { _capster: string; _date: string }
        Returns: {
          jam_mulai: string
          jam_selesai: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_contact_taken: {
        Args: { _email: string; _phone: string }
        Returns: string
      }
      taken_slots: {
        Args: { _capster: string; _date: string }
        Returns: {
          durasi: number
          jam: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "customer"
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
    Enums: {
      app_role: ["admin", "customer"],
    },
  },
} as const
