export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          designation: string | null
          display_name: string | null
          id: string
          updated_at: string
          user_id: string
          role: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          designation?: string | null
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
          role?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          designation?: string | null
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
          role?: string
        }
        Relationships: []
      }
      cases: {
        Row: {
          id: string
          case_number: string
          title: string
          type: string
          court: string
          petitioner: string
          respondent: string
          description: string | null
          filing_date: string
          priority: string
          status: string
          current_phase: string
          filed_by: string | null
          assigned_judge: string | null
          assigned_lawyer: string | null
          created_at: string
          updated_at: string
          resolved_at: string | null
          is_delay_flagged: boolean
          delay_reason: string | null
        }
        Insert: {
          id?: string
          case_number: string
          title: string
          type: string
          court: string
          petitioner: string
          respondent: string
          description?: string | null
          filing_date: string
          priority?: string
          status?: string
          current_phase?: string
          filed_by?: string | null
          assigned_judge?: string | null
          assigned_lawyer?: string | null
          created_at?: string
          updated_at?: string
          resolved_at?: string | null
          is_delay_flagged?: boolean
          delay_reason?: string | null
        }
        Update: {
          id?: string
          case_number?: string
          title?: string
          type?: string
          court?: string
          petitioner?: string
          respondent?: string
          description?: string | null
          filing_date?: string
          priority?: string
          status?: string
          current_phase?: string
          filed_by?: string | null
          assigned_judge?: string | null
          assigned_lawyer?: string | null
          created_at?: string
          updated_at?: string
          resolved_at?: string | null
          is_delay_flagged?: boolean
          delay_reason?: string | null
        }
        Relationships: []
      }
      hearings: {
        Row: {
          id: string
          case_id: string
          hearing_date: string
          hearing_type: string | null
          courtroom: string | null
          judge_id: string | null
          status: string
          notes: string | null
          outcome: string | null
          next_hearing_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          case_id: string
          hearing_date: string
          hearing_type?: string | null
          courtroom?: string | null
          judge_id?: string | null
          status?: string
          notes?: string | null
          outcome?: string | null
          next_hearing_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          case_id?: string
          hearing_date?: string
          hearing_type?: string | null
          courtroom?: string | null
          judge_id?: string | null
          status?: string
          notes?: string | null
          outcome?: string | null
          next_hearing_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      evidence: {
        Row: {
          id: string
          case_id: string
          title: string
          description: string | null
          type: string | null
          status: string
          file_url: string | null
          submitted_by: string | null
          submitted_at: string
          verified_by: string | null
          verified_at: string | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          case_id: string
          title: string
          description?: string | null
          type?: string | null
          status?: string
          file_url?: string | null
          submitted_by?: string | null
          submitted_at?: string
          verified_by?: string | null
          verified_at?: string | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          case_id?: string
          title?: string
          description?: string | null
          type?: string | null
          status?: string
          file_url?: string | null
          submitted_by?: string | null
          submitted_at?: string
          verified_by?: string | null
          verified_at?: string | null
          notes?: string | null
          created_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          case_id: string | null
          hearing_id: string | null
          type: string
          title: string
          message: string
          is_read: boolean
          created_at: string
          scheduled_for: string | null
        }
        Insert: {
          id?: string
          user_id: string
          case_id?: string | null
          hearing_id?: string | null
          type: string
          title: string
          message: string
          is_read?: boolean
          created_at?: string
          scheduled_for?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          case_id?: string | null
          hearing_id?: string | null
          type?: string
          title?: string
          message?: string
          is_read?: boolean
          created_at?: string
          scheduled_for?: string | null
        }
        Relationships: []
      }
      case_activities: {
        Row: {
          id: string
          case_id: string
          user_id: string | null
          activity_type: string
          description: string
          metadata: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          case_id: string
          user_id?: string | null
          activity_type: string
          description: string
          metadata?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          case_id?: string
          user_id?: string | null
          activity_type?: string
          description?: string
          metadata?: Json | null
          created_at?: string
        }
        Relationships: []
      }
      case_assignments: {
        Row: {
          id: string
          case_id: string
          user_id: string
          role: string
          assigned_at: string
          assigned_by: string | null
        }
        Insert: {
          id?: string
          case_id: string
          user_id: string
          role: string
          assigned_at?: string
          assigned_by?: string | null
        }
        Update: {
          id?: string
          case_id?: string
          user_id?: string
          role?: string
          assigned_at?: string
          assigned_by?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
