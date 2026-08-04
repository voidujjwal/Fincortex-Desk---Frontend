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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      agent_reports: {
        Row: {
          agent_name: Database["public"]["Enums"]["agent_name"]
          analysis_id: string
          created_at: string
          execution_time: number | null
          id: string
          markdown_report: string | null
          model_used: string | null
          tokens_used: number
        }
        Insert: {
          agent_name: Database["public"]["Enums"]["agent_name"]
          analysis_id: string
          created_at?: string
          execution_time?: number | null
          id?: string
          markdown_report?: string | null
          model_used?: string | null
          tokens_used?: number
        }
        Update: {
          agent_name?: Database["public"]["Enums"]["agent_name"]
          analysis_id?: string
          created_at?: string
          execution_time?: number | null
          id?: string
          markdown_report?: string | null
          model_used?: string | null
          tokens_used?: number
        }
        Relationships: [
          {
            foreignKeyName: "agent_reports_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "analyses"
            referencedColumns: ["id"]
          },
        ]
      }
      analyses: {
        Row: {
          agent_outputs: Json | null
          analysis_date: string
          bear_debate: string | null
          bull_debate: string | null
          company_name: string | null
          completed_at: string | null
          confidence: number | null
          created_at: string
          debate: Json | null
          decision: string | null
          execution_time: number | null
          fundamentals_report: string | null
          id: string
          investment_plan: string | null
          judge_decision: string | null
          market: string | null
          market_report: string | null
          news_report: string | null
          risk_level: Database["public"]["Enums"]["risk_level"] | null
          risk_manager: Json | null
          risk_manager_decision: string | null
          risk_score: number | null
          selected_models: Json
          sentiment_report: string | null
          status: Database["public"]["Enums"]["analysis_status"]
          summary: string | null
          ticker: string
          trader: Json | null
          trader_investment_plan: string | null
          updated_at: string
          user_id: string
          verdict: Json | null
        }
        Insert: {
          agent_outputs?: Json | null
          analysis_date?: string
          bear_debate?: string | null
          bull_debate?: string | null
          company_name?: string | null
          completed_at?: string | null
          confidence?: number | null
          created_at?: string
          debate?: Json | null
          decision?: string | null
          execution_time?: number | null
          fundamentals_report?: string | null
          id?: string
          investment_plan?: string | null
          judge_decision?: string | null
          market?: string | null
          market_report?: string | null
          news_report?: string | null
          risk_level?: Database["public"]["Enums"]["risk_level"] | null
          risk_manager?: Json | null
          risk_manager_decision?: string | null
          risk_score?: number | null
          selected_models?: Json
          sentiment_report?: string | null
          status?: Database["public"]["Enums"]["analysis_status"]
          summary?: string | null
          ticker: string
          trader?: Json | null
          trader_investment_plan?: string | null
          updated_at?: string
          user_id: string
          verdict?: Json | null
        }
        Update: {
          agent_outputs?: Json | null
          analysis_date?: string
          bear_debate?: string | null
          bull_debate?: string | null
          company_name?: string | null
          completed_at?: string | null
          confidence?: number | null
          created_at?: string
          debate?: Json | null
          decision?: string | null
          execution_time?: number | null
          fundamentals_report?: string | null
          id?: string
          investment_plan?: string | null
          judge_decision?: string | null
          market?: string | null
          market_report?: string | null
          news_report?: string | null
          risk_level?: Database["public"]["Enums"]["risk_level"] | null
          risk_manager?: Json | null
          risk_manager_decision?: string | null
          risk_score?: number | null
          selected_models?: Json
          sentiment_report?: string | null
          status?: Database["public"]["Enums"]["analysis_status"]
          summary?: string | null
          ticker?: string
          trader?: Json | null
          trader_investment_plan?: string | null
          updated_at?: string
          user_id?: string
          verdict?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "analyses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      analysis_events: {
        Row: {
          agent: Database["public"]["Enums"]["agent_name"]
          analysis_id: string
          id: string
          message: string | null
          progress: number | null
          status: Database["public"]["Enums"]["analysis_status"]
          timestamp: string
        }
        Insert: {
          agent: Database["public"]["Enums"]["agent_name"]
          analysis_id: string
          id?: string
          message?: string | null
          progress?: number | null
          status: Database["public"]["Enums"]["analysis_status"]
          timestamp?: string
        }
        Update: {
          agent?: Database["public"]["Enums"]["agent_name"]
          analysis_id?: string
          id?: string
          message?: string | null
          progress?: number | null
          status?: Database["public"]["Enums"]["analysis_status"]
          timestamp?: string
        }
        Relationships: [
          {
            foreignKeyName: "analysis_events_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "analyses"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          analysis_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          analysis_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          analysis_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "analyses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      model_config: {
        Row: {
          bear_model: string | null
          bull_model: string | null
          created_at: string
          fundamental_model: string | null
          news_model: string | null
          risk_model: string | null
          sentiment_model: string | null
          social_model: string | null
          technical_model: string | null
          trader_model: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          bear_model?: string | null
          bull_model?: string | null
          created_at?: string
          fundamental_model?: string | null
          news_model?: string | null
          risk_model?: string | null
          sentiment_model?: string | null
          social_model?: string | null
          technical_model?: string | null
          trader_model?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          bear_model?: string | null
          bull_model?: string | null
          created_at?: string
          fundamental_model?: string | null
          news_model?: string | null
          risk_model?: string | null
          sentiment_model?: string | null
          social_model?: string | null
          technical_model?: string | null
          trader_model?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "model_config_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          data: Json
          id: string
          read: boolean
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          updated_at: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          data?: Json
          id?: string
          read?: boolean
          title: string
          type?: Database["public"]["Enums"]["notification_type"]
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          data?: Json
          id?: string
          read?: boolean
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          daily_limit: number | null
          email: string
          full_name: string | null
          id: string
          plan: Database["public"]["Enums"]["user_plan"]
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          daily_limit?: number | null
          email: string
          full_name?: string | null
          id?: string
          plan?: Database["public"]["Enums"]["user_plan"]
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          daily_limit?: number | null
          email?: string
          full_name?: string | null
          id?: string
          plan?: Database["public"]["Enums"]["user_plan"]
          updated_at?: string
        }
        Relationships: []
      }
      settings: {
        Row: {
          auto_scroll: boolean
          created_at: string
          email_notifications: boolean
          markdown_enabled: boolean
          streaming_enabled: boolean
          theme: Database["public"]["Enums"]["ui_theme"]
          timezone: string
          updated_at: string
          user_id: string
        }
        Insert: {
          auto_scroll?: boolean
          created_at?: string
          email_notifications?: boolean
          markdown_enabled?: boolean
          streaming_enabled?: boolean
          theme?: Database["public"]["Enums"]["ui_theme"]
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          auto_scroll?: boolean
          created_at?: string
          email_notifications?: boolean
          markdown_enabled?: boolean
          streaming_enabled?: boolean
          theme?: Database["public"]["Enums"]["ui_theme"]
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      usage: {
        Row: {
          analysis_count: number
          created_at: string
          date: string
          updated_at: string
          user_id: string
        }
        Insert: {
          analysis_count?: number
          created_at?: string
          date?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          analysis_count?: number
          created_at?: string
          date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "usage_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      watchlist: {
        Row: {
          company_name: string | null
          created_at: string
          id: string
          market: string | null
          ticker: string
          updated_at: string
          user_id: string
        }
        Insert: {
          company_name?: string | null
          created_at?: string
          id?: string
          market?: string | null
          ticker: string
          updated_at?: string
          user_id: string
        }
        Update: {
          company_name?: string | null
          created_at?: string
          id?: string
          market?: string | null
          ticker?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "watchlist_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      dashboard_user_summary: {
        Row: {
          analyses_last_30_days: number | null
          analyses_today: number | null
          avg_execution_time_seconds: number | null
          completed_analyses: number | null
          last_analysis_at: string | null
          pending_analyses: number | null
          running_analyses: number | null
          user_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "analyses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      dashboard_user_top_tickers: {
        Row: {
          analysis_count: number | null
          ticker: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      dashboard_stats: { Args: never; Returns: Json }
      decrement_daily_usage: {
        Args: { p_date?: string; p_user_id: string }
        Returns: undefined
      }
      increment_daily_usage: {
        Args: { p_date?: string; p_user_id: string }
        Returns: undefined
      }
      remaining_daily_usage: { Args: { p_user_id: string }; Returns: number }
    }
    Enums: {
      agent_name:
        | "technical"
        | "fundamental"
        | "news"
        | "social"
        | "sentiment"
        | "bull"
        | "bear"
        | "trader"
        | "risk"
      analysis_status:
        | "pending"
        | "running"
        | "completed"
        | "failed"
        | "canceled"
      notification_type: "info" | "warning" | "alert" | "success" | "update"
      risk_level: "low" | "medium" | "high" | "critical"
      ui_theme: "light" | "dark" | "system"
      user_plan: "free" | "pro" | "enterprise"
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
    Enums: {
      agent_name: [
        "technical",
        "fundamental",
        "news",
        "social",
        "sentiment",
        "bull",
        "bear",
        "trader",
        "risk",
      ],
      analysis_status: [
        "pending",
        "running",
        "completed",
        "failed",
        "canceled",
      ],
      notification_type: ["info", "warning", "alert", "success", "update"],
      risk_level: ["low", "medium", "high", "critical"],
      ui_theme: ["light", "dark", "system"],
      user_plan: ["free", "pro", "enterprise"],
    },
  },
} as const
