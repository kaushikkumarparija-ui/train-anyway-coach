// Hand-written against the TrainAnyway Supabase schema (project qxujporetyhylobkemqc).
// Source of truth: TrainAnyway repo migrations (init_schema / app_integration).
// Regenerate with `supabase gen types typescript` when convenient.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Availability = { days_per_week?: number; minutes_per_session?: number; raw?: string } | null;

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          user_id: string;
          name: string | null;
          tz: string | null;
          goal: string | null;
          fitness_level: string | null;
          body_type: string | null;
          availability: Availability;
          equipment: string | null;
          quit_reasons: string | null;
          motivation_weights: Json;
          quiet_hours: Json;
          telegram_chat_id: string | null;
          par_q_status: string | null;
          onboarding_step: number | null;
          created_at: string;
        };
        Insert: {
          user_id: string;
          name?: string | null;
          tz?: string | null;
          goal?: string | null;
          fitness_level?: string | null;
          body_type?: string | null;
          availability?: Availability;
          equipment?: string | null;
          quit_reasons?: string | null;
          motivation_weights?: Json;
          quiet_hours?: Json;
          telegram_chat_id?: string | null;
          par_q_status?: string | null;
          onboarding_step?: number | null;
        };
        Update: {
          name?: string | null;
          tz?: string | null;
          goal?: string | null;
          fitness_level?: string | null;
          body_type?: string | null;
          availability?: Availability;
          equipment?: string | null;
          quit_reasons?: string | null;
          motivation_weights?: Json;
          quiet_hours?: Json;
          telegram_chat_id?: string | null;
          par_q_status?: string | null;
          onboarding_step?: number | null;
        };
        Relationships: [];
      };
      plans: {
        Row: {
          id: string;
          user_id: string;
          week_start: string;
          status: string | null;
          rationale: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          week_start: string;
          status?: string | null;
          rationale?: string | null;
        };
        Update: { status?: string | null; rationale?: string | null };
        Relationships: [];
      };
      sessions: {
        Row: {
          id: string;
          plan_id: string | null;
          user_id: string;
          scheduled_date: string | null;
          title: string | null;
          duration_min: number | null;
          intensity: string | null;
          exercise_ids: Json;
          fallback: Json;
          when_where: string | null;
          status: string | null;
          rpe: string | null;
          note: string | null;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          plan_id?: string | null;
          user_id: string;
          scheduled_date?: string | null;
          title?: string | null;
          duration_min?: number | null;
          intensity?: string | null;
          exercise_ids?: Json;
          fallback?: Json;
          when_where?: string | null;
          status?: string | null;
          rpe?: string | null;
          note?: string | null;
          completed_at?: string | null;
        };
        Update: {
          scheduled_date?: string | null;
          title?: string | null;
          duration_min?: number | null;
          intensity?: string | null;
          exercise_ids?: Json;
          fallback?: Json;
          when_where?: string | null;
          status?: string | null;
          rpe?: string | null;
          note?: string | null;
          completed_at?: string | null;
        };
        Relationships: [];
      };
      exercises: {
        Row: {
          id: string;
          name: string | null;
          muscle_group: string | null;
          equipment: string | null;
          difficulty: string | null;
          instructions: string | null;
          image_url: string | null;
          contraindication_tags: string[] | null;
        };
        Insert: {
          id: string;
          name?: string | null;
          muscle_group?: string | null;
          equipment?: string | null;
          difficulty?: string | null;
          instructions?: string | null;
          image_url?: string | null;
          contraindication_tags?: string[] | null;
        };
        Update: {
          name?: string | null;
          muscle_group?: string | null;
          equipment?: string | null;
          difficulty?: string | null;
          instructions?: string | null;
          image_url?: string | null;
          contraindication_tags?: string[] | null;
        };
        Relationships: [];
      };
      custom_workouts: {
        Row: {
          id: string;
          user_id: string;
          name: string | null;
          exercise_list: Json;
          validated: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name?: string | null;
          exercise_list?: Json;
          validated?: boolean;
        };
        Update: { name?: string | null; exercise_list?: Json; validated?: boolean };
        Relationships: [];
      };
      messages: {
        Row: {
          id: number;
          user_id: string;
          role: string | null;
          content: string | null;
          cards: Json;
          created_at: string;
        };
        Insert: {
          user_id: string;
          role?: string | null;
          content?: string | null;
          cards?: Json;
        };
        Update: { content?: string | null; cards?: Json };
        Relationships: [];
      };
      interruptions: {
        Row: {
          id: string;
          user_id: string;
          type: string | null;
          details: Json;
          reported_at: string;
          resolution: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          type?: string | null;
          details?: Json;
          resolution?: string | null;
        };
        Update: { resolution?: string | null };
        Relationships: [];
      };
      nudges: {
        Row: {
          id: string;
          user_id: string;
          type: string | null;
          channel: string | null;
          style: string | null;
          content: string | null;
          sent_at: string;
          outcome: boolean | null;
          outcome_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          type?: string | null;
          channel?: string | null;
          style?: string | null;
          content?: string | null;
          outcome?: boolean | null;
          outcome_at?: string | null;
        };
        Update: { outcome?: boolean | null; outcome_at?: string | null };
        Relationships: [];
      };
      food_logs: {
        Row: {
          id: string;
          user_id: string;
          description: string | null;
          calories: number | null;
          protein_g: number | null;
          carbs_g: number | null;
          fat_g: number | null;
          logged_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          description?: string | null;
          calories?: number | null;
          protein_g?: number | null;
          carbs_g?: number | null;
          fat_g?: number | null;
        };
        Update: { description?: string | null };
        Relationships: [];
      };
      water_logs: {
        Row: { id: string; user_id: string; amount_ml: number; logged_at: string };
        Insert: { id?: string; user_id: string; amount_ml?: number };
        Update: { amount_ml?: number };
        Relationships: [];
      };
      link_tokens: {
        Row: { token: string; user_id: string; used: boolean; created_at: string };
        Insert: { token: string; user_id: string; used?: boolean };
        Update: { used?: boolean };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
