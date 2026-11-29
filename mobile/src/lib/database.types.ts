// Generated from the live Supabase schema (project bcskupguftgwjcpkvnoo). Do not edit by hand.
// Regenerate after a migration: npx supabase gen types typescript --project-id bcskupguftgwjcpkvnoo > src/lib/database.types.ts

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '14.18';
  };
  public: {
    Tables: {
      amenities: {
        Row: { id: number; name: string; slug: string };
        Insert: { id?: never; name: string; slug: string };
        Update: { id?: never; name?: string; slug?: string };
        Relationships: [];
      };
      app_users: {
        Row: { created_at: string; email: string; id: string; password_hash: string };
        Insert: { created_at?: string; email: string; id?: string; password_hash: string };
        Update: { created_at?: string; email?: string; id?: string; password_hash?: string };
        Relationships: [];
      };
      check_ins: {
        Row: { checked_in_at: string; gym_id: string; id: string; pass_id: string; redeemed_by: string | null; user_id: string };
        Insert: { checked_in_at?: string; gym_id: string; id?: string; pass_id: string; redeemed_by?: string | null; user_id: string };
        Update: { checked_in_at?: string; gym_id?: string; id?: string; pass_id?: string; redeemed_by?: string | null; user_id?: string };
        Relationships: [
          { foreignKeyName: 'check_ins_gym_id_fkey'; columns: ['gym_id']; isOneToOne: false; referencedRelation: 'gyms'; referencedColumns: ['id'] },
          { foreignKeyName: 'check_ins_pass_id_fkey'; columns: ['pass_id']; isOneToOne: false; referencedRelation: 'passes'; referencedColumns: ['id'] },
          { foreignKeyName: 'check_ins_redeemed_by_fkey'; columns: ['redeemed_by']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
          { foreignKeyName: 'check_ins_user_id_fkey'; columns: ['user_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ];
      };
      goal_entries: {
        Row: { created_at: string; goal_id: string; id: string; logged_on: string; user_id: string; value: number; workout_id: string | null };
        Insert: { created_at?: string; goal_id: string; id?: string; logged_on: string; user_id: string; value: number; workout_id?: string | null };
        Update: Partial<Database['public']['Tables']['goal_entries']['Insert']>;
        Relationships: [
          { foreignKeyName: 'goal_entries_goal_id_fkey'; columns: ['goal_id']; isOneToOne: false; referencedRelation: 'goals'; referencedColumns: ['id'] },
          { foreignKeyName: 'goal_entries_user_id_fkey'; columns: ['user_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
          { foreignKeyName: 'goal_entries_workout_id_fkey'; columns: ['workout_id']; isOneToOne: false; referencedRelation: 'workouts'; referencedColumns: ['id'] },
        ];
      };
      goals: {
        Row: {
          achieved_at: string | null;
          created_at: string;
          id: string;
          kind: string;
          lift: string | null;
          start_value: number;
          target_value: number;
          unit: string;
          updated_at: string;
          user_id: string;
        };
        Insert: { kind: string; lift?: string | null; start_value: number; target_value: number; unit: string; user_id: string };
        Update: { [_ in never]: never }; // goals aren't edited after they're set
        Relationships: [
          { foreignKeyName: 'goals_user_id_fkey'; columns: ['user_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ];
      };
      gym_amenities: {
        Row: { amenity_id: number; gym_id: string };
        Insert: { amenity_id: number; gym_id: string };
        Update: { amenity_id?: number; gym_id?: string };
        Relationships: [
          { foreignKeyName: 'gym_amenities_amenity_id_fkey'; columns: ['amenity_id']; isOneToOne: false; referencedRelation: 'amenities'; referencedColumns: ['id'] },
          { foreignKeyName: 'gym_amenities_gym_id_fkey'; columns: ['gym_id']; isOneToOne: false; referencedRelation: 'gyms'; referencedColumns: ['id'] },
        ];
      };
      gym_photos: {
        Row: { caption: string | null; gym_id: string; id: string; sort_order: number; url: string };
        Insert: { caption?: string | null; gym_id: string; id?: string; sort_order?: number; url: string };
        Update: { caption?: string | null; gym_id?: string; id?: string; sort_order?: number; url?: string };
        Relationships: [
          { foreignKeyName: 'gym_photos_gym_id_fkey'; columns: ['gym_id']; isOneToOne: false; referencedRelation: 'gyms'; referencedColumns: ['id'] },
        ];
      };
      gym_reviews: {
        Row: { body: string; created_at: string; gym_id: string; id: string; is_sample: boolean; rating: number; updated_at: string; user_id: string | null };
        Insert: { body: string; created_at?: string; gym_id: string; id?: string; is_sample?: boolean; rating: number; updated_at?: string; user_id?: string | null };
        Update: Partial<Database['public']['Tables']['gym_reviews']['Insert']>;
        Relationships: [
          { foreignKeyName: 'gym_reviews_gym_id_fkey'; columns: ['gym_id']; isOneToOne: false; referencedRelation: 'gyms'; referencedColumns: ['id'] },
          { foreignKeyName: 'gym_reviews_user_id_fkey'; columns: ['user_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ];
      };
      gym_staff: {
        Row: { created_at: string; gym_id: string; user_id: string };
        Insert: { created_at?: string; gym_id: string; user_id: string };
        Update: { created_at?: string; gym_id?: string; user_id?: string };
        Relationships: [
          { foreignKeyName: 'gym_staff_gym_id_fkey'; columns: ['gym_id']; isOneToOne: false; referencedRelation: 'gyms'; referencedColumns: ['id'] },
          { foreignKeyName: 'gym_staff_user_id_fkey'; columns: ['user_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ];
      };
      gym_training_styles: {
        Row: { gym_id: string; style_id: number };
        Insert: { gym_id: string; style_id: number };
        Update: { gym_id?: string; style_id?: number };
        Relationships: [
          { foreignKeyName: 'gym_training_styles_gym_id_fkey'; columns: ['gym_id']; isOneToOne: false; referencedRelation: 'gyms'; referencedColumns: ['id'] },
          { foreignKeyName: 'gym_training_styles_style_id_fkey'; columns: ['style_id']; isOneToOne: false; referencedRelation: 'training_styles'; referencedColumns: ['id'] },
        ];
      };
      gyms: {
        Row: {
          address_line1: string | null;
          city: string;
          country: string;
          created_at: string;
          data_source: string | null;
          data_verified_at: string | null;
          description: string | null;
          google_place_id: string | null;
          hours: Json | null;
          hours_is_demo: boolean;
          id: string;
          is_active: boolean;
          is_partner: boolean;
          lat: number | null;
          lng: number | null;
          location: unknown;
          name: string;
          notes: string | null;
          phone: string | null;
          postal_code: string | null;
          slug: string;
          source_url: string | null;
          state: string;
          stripe_account_id: string | null;
          updated_at: string;
          website_url: string | null;
        };
        Insert: {
          address_line1?: string | null;
          city: string;
          country?: string;
          created_at?: string;
          data_source?: string | null;
          data_verified_at?: string | null;
          description?: string | null;
          google_place_id?: string | null;
          hours?: Json | null;
          hours_is_demo?: boolean;
          id?: string;
          is_active?: boolean;
          is_partner?: boolean;
          lat?: number | null;
          lng?: number | null;
          location?: unknown;
          name: string;
          notes?: string | null;
          phone?: string | null;
          postal_code?: string | null;
          slug: string;
          source_url?: string | null;
          state?: string;
          stripe_account_id?: string | null;
          updated_at?: string;
          website_url?: string | null;
        };
        Update: Partial<Database['public']['Tables']['gyms']['Insert']>;
        Relationships: [];
      };
      pass_options: {
        Row: {
          created_at: string;
          currency: string;
          duration_days: number;
          gym_id: string;
          id: string;
          is_active: boolean;
          is_demo: boolean;
          name: string;
          notes: string | null;
          pass_type: Database['public']['Enums']['pass_type'];
          price_cents: number;
          price_confidence: Database['public']['Enums']['price_confidence'];
          price_source_url: string | null;
          price_verified_at: string | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          currency?: string;
          duration_days: number;
          gym_id: string;
          id?: string;
          is_active?: boolean;
          is_demo?: boolean;
          name: string;
          notes?: string | null;
          pass_type: Database['public']['Enums']['pass_type'];
          price_cents: number;
          price_confidence?: Database['public']['Enums']['price_confidence'];
          price_source_url?: string | null;
          price_verified_at?: string | null;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['pass_options']['Insert']>;
        Relationships: [
          { foreignKeyName: 'pass_options_gym_id_fkey'; columns: ['gym_id']; isOneToOne: false; referencedRelation: 'gyms'; referencedColumns: ['id'] },
        ];
      };
      passes: {
        Row: {
          activated_at: string | null;
          code: string;
          created_at: string;
          duration_days: number;
          expires_at: string | null;
          gym_id: string;
          id: string;
          pass_type: Database['public']['Enums']['pass_type'];
          purchase_id: string;
          short_code: string;
          status: Database['public']['Enums']['pass_status'];
          updated_at: string;
          user_id: string;
        };
        Insert: {
          activated_at?: string | null;
          code?: string;
          created_at?: string;
          duration_days: number;
          expires_at?: string | null;
          gym_id: string;
          id?: string;
          pass_type: Database['public']['Enums']['pass_type'];
          purchase_id: string;
          short_code?: string;
          status?: Database['public']['Enums']['pass_status'];
          updated_at?: string;
          user_id: string;
        };
        Update: Partial<Database['public']['Tables']['passes']['Insert']>;
        Relationships: [
          { foreignKeyName: 'passes_gym_id_fkey'; columns: ['gym_id']; isOneToOne: false; referencedRelation: 'gyms'; referencedColumns: ['id'] },
          { foreignKeyName: 'passes_purchase_id_fkey'; columns: ['purchase_id']; isOneToOne: true; referencedRelation: 'purchases'; referencedColumns: ['id'] },
          { foreignKeyName: 'passes_user_id_fkey'; columns: ['user_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ];
      };
      profiles: {
        Row: { avatar_url: string | null; bio: string | null; created_at: string; display_name: string | null; home_city: string | null; id: string; share_gym: boolean; show_checkins: boolean; show_goals: boolean; training_mode: string | null; updated_at: string; username: string | null };
        Insert: { avatar_url?: string | null; bio?: string | null; created_at?: string; display_name?: string | null; home_city?: string | null; id: string; share_gym?: boolean; show_checkins?: boolean; show_goals?: boolean; training_mode?: string | null; updated_at?: string; username?: string | null };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      purchases: {
        Row: {
          amount_cents: number;
          created_at: string;
          currency: string;
          gym_id: string;
          id: string;
          is_demo: boolean;
          pass_option_id: string;
          platform_fee_cents: number;
          status: Database['public']['Enums']['purchase_status'];
          stripe_payment_intent_id: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          amount_cents: number;
          created_at?: string;
          currency?: string;
          gym_id: string;
          id?: string;
          is_demo?: boolean;
          pass_option_id: string;
          platform_fee_cents?: number;
          status?: Database['public']['Enums']['purchase_status'];
          stripe_payment_intent_id?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: Partial<Database['public']['Tables']['purchases']['Insert']>;
        Relationships: [
          { foreignKeyName: 'purchases_gym_id_fkey'; columns: ['gym_id']; isOneToOne: false; referencedRelation: 'gyms'; referencedColumns: ['id'] },
          { foreignKeyName: 'purchases_pass_option_id_fkey'; columns: ['pass_option_id']; isOneToOne: false; referencedRelation: 'pass_options'; referencedColumns: ['id'] },
          { foreignKeyName: 'purchases_user_id_fkey'; columns: ['user_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ];
      };
      review_reports: {
        Row: { created_at: string; reason: string | null; reporter_id: string; review_id: string };
        Insert: { created_at?: string; reason?: string | null; reporter_id: string; review_id: string };
        Update: { created_at?: string; reason?: string | null; reporter_id?: string; review_id?: string };
        Relationships: [
          { foreignKeyName: 'review_reports_reporter_id_fkey'; columns: ['reporter_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
          { foreignKeyName: 'review_reports_review_id_fkey'; columns: ['review_id']; isOneToOne: false; referencedRelation: 'gym_reviews'; referencedColumns: ['id'] },
        ];
      };
      user_reports: {
        Row: { created_at: string; id: string; reason: string | null; reported_id: string; reporter_id: string; workout_id: string | null };
        Insert: { created_at?: string; id?: string; reason?: string | null; reported_id: string; reporter_id: string; workout_id?: string | null };
        Update: Partial<Database['public']['Tables']['user_reports']['Insert']>;
        Relationships: [];
      };
      saved_gyms: {
        Row: { created_at: string; gym_id: string; user_id: string };
        Insert: { created_at?: string; gym_id: string; user_id: string };
        Update: { created_at?: string; gym_id?: string; user_id?: string };
        Relationships: [
          { foreignKeyName: 'saved_gyms_gym_id_fkey'; columns: ['gym_id']; isOneToOne: false; referencedRelation: 'gyms'; referencedColumns: ['id'] },
          { foreignKeyName: 'saved_gyms_user_id_fkey'; columns: ['user_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ];
      };
      workouts: {
        Row: { created_at: string; gym_id: string | null; id: string; kind: string; logged_on: string; note: string | null; updated_at: string; user_id: string };
        Insert: { created_at?: string; gym_id?: string | null; id?: string; kind: string; logged_on: string; note?: string | null; updated_at?: string; user_id: string };
        Update: Partial<Database['public']['Tables']['workouts']['Insert']>;
        Relationships: [
          { foreignKeyName: 'workouts_gym_id_fkey'; columns: ['gym_id']; isOneToOne: false; referencedRelation: 'gyms'; referencedColumns: ['id'] },
          { foreignKeyName: 'workouts_user_id_fkey'; columns: ['user_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ];
      };
      training_styles: {
        Row: { id: number; name: string; slug: string };
        Insert: { id?: never; name: string; slug: string };
        Update: { id?: never; name?: string; slug?: string };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      activate_pass: {
        Args: { p_pass_id: string };
        Returns: Database['public']['Tables']['passes']['Row'];
        SetofOptions: { from: '*'; to: 'passes'; isOneToOne: true; isSetofReturn: false };
      };
      demo_checkout: { Args: { p_option_id: string }; Returns: string };
      desk_check_in: {
        Args: { p_code: string; p_gym_id: string };
        Returns: {
          checked_in_at: string;
          duration_days: number;
          expires_at: string;
          holder_avatar: string;
          holder_name: string;
          pass_type: Database['public']['Enums']['pass_type'];
          result: string;
        }[];
      };
      desk_stats: { Args: { p_gym_id: string }; Returns: Json };
      expire_passes: { Args: never; Returns: number };
      follow: { Args: { p_follow: boolean; p_user: string }; Returns: undefined };
      get_feed: {
        Args: { p_before?: string; p_limit?: number };
        Returns: {
          at: string;
          avatar_url: string;
          display_name: string;
          goal_kind: string;
          goal_lift: string;
          goal_target: number;
          goal_unit: string;
          gym_name: string;
          gym_slug: string;
          i_propped: boolean;
          item_id: string;
          item_type: string;
          kind: string;
          logged_on: string;
          note: string;
          props: number;
          user_id: string;
          username: string;
        }[];
      };
      get_follow_list: {
        Args: { p_followers: boolean; p_username: string };
        Returns: { avatar_url: string; display_name: string; i_follow: boolean; id: string; username: string }[];
      };
      get_profile_by_username: {
        Args: { p_today: string; p_username: string };
        Returns: {
          avatar_url: string;
          bio: string;
          display_name: string;
          followers: number;
          following: number;
          follows_me: boolean;
          goals: Json;
          i_blocked: boolean;
          i_follow: boolean;
          id: string;
          is_me: boolean;
          partner_status: string;
          show_checkins: boolean;
          show_goals: boolean;
          streak: number;
          username: string;
          workouts: Json;
        }[];
      };
      my_partners: {
        Args: { p_today: string };
        Returns: {
          avatar_url: string;
          display_name: string;
          id: string;
          logged_today: boolean;
          missed_yesterday: boolean;
          status: string;
          streak: number;
          username: string;
        }[];
      };
      nudge: { Args: { p_today: string; p_user: string }; Returns: undefined };
      search_people: {
        Args: { p_query: string };
        Returns: { avatar_url: string; display_name: string; i_follow: boolean; id: string; username: string }[];
      };
      set_block: { Args: { p_block: boolean; p_user: string }; Returns: undefined };
      set_partner: { Args: { p_action: string; p_user: string }; Returns: undefined };
      take_nudges: { Args: never; Returns: { created_at: string; from_avatar: string; from_name: string; from_username: string }[] };
      toggle_props: { Args: { p_goal: string | null; p_workout: string | null }; Returns: boolean };
      my_streak: { Args: { p_today: string }; Returns: number };
      fulfill_purchase: { Args: { p_purchase_id: string }; Returns: string };
      gym_ratings: {
        Args: { p_gym_ids: string[] };
        Returns: { gym_id: string; rating_avg: number; rating_count: number }[];
      };
      gym_reviews_for: {
        Args: { p_gym_id: string };
        Returns: {
          author_avatar: string;
          author_name: string;
          body: string;
          created_at: string;
          id: string;
          is_mine: boolean;
          is_sample: boolean;
          rating: number;
        }[];
      };
      search_gyms: {
        Args: {
          p_city?: string;
          p_lat?: number;
          p_lng?: number;
          p_max_price_cents?: number;
          p_radius_m?: number;
          p_style_slugs?: string[];
        };
        Returns: {
          address_line1: string;
          amenity_slugs: string[];
          city: string;
          cover_photo_url: string;
          distance_m: number;
          gym_id: string;
          is_partner: boolean;
          lat: number;
          lng: number;
          min_price_cents: number;
          min_price_confidence: Database['public']['Enums']['price_confidence'];
          min_price_pass_type: Database['public']['Enums']['pass_type'];
          name: string;
          rating_avg: number;
          rating_count: number;
          slug: string;
          state: string;
          style_slugs: string[];
        }[];
      };
      validate_pass: {
        Args: { p_code: string };
        Returns: {
          expires_at: string;
          gym_id: string;
          is_valid: boolean;
          pass_id: string;
          status: Database['public']['Enums']['pass_status'];
        }[];
      };
    };
    Enums: {
      pass_status: 'inactive' | 'active' | 'expired' | 'cancelled';
      pass_type: 'day' | 'week' | 'month';
      price_confidence: 'official' | 'third_party' | 'unverified';
      purchase_status: 'pending' | 'succeeded' | 'failed' | 'refunded';
    };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicSchema = Database['public'];
export type Tables<T extends keyof PublicSchema['Tables']> = PublicSchema['Tables'][T]['Row'];
export type Enums<T extends keyof PublicSchema['Enums']> = PublicSchema['Enums'][T];
