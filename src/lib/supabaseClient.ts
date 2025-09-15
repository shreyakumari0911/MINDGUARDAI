import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

// Ensure that the Supabase URL and anonymous key are provided
if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Supabase URL or Anon Key is missing. Mood tracking features will not be available.");
  // Optionally throw an error or handle this more gracefully based on application needs
  // For now, we will proceed with a disabled supabase client if keys are missing
  // export const supabase = undefined as unknown as any; // This line is for temporarily disabling
}

export const supabase = createClient(
  supabaseUrl as string,
  supabaseAnonKey as string
);

// Helper to define database types if needed, though typically done with `supabase gen types`
export type Database = {
  public: {
    Tables: {
      mood_entries: {
        Row: {
          id: string;
          user_id: string | null; // Assuming authentication or anonymous usage
          text_input: string;
          risk_level: string;
          risk_probability: number;
          sentiment_score: number;
          sadness: number;
          anxiety: number;
          anger: number;
          joy: number;
          created_at: string; // Changed from timestamp
          // Store an optional JSONB for full features if needed
          full_features: any | null; 
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          text_input: string;
          risk_level: string;
          risk_probability: number;
          sentiment_score: number;
          sadness: number;
          anxiety: number;
          anger: number;
          joy: number;
          created_at?: string; // Changed from timestamp
          full_features?: any | null; 
        };
        Update: {
          id?: string;
          user_id?: string | null;
          text_input?: string;
          risk_level?: string;
          risk_probability?: number;
          sentiment_score?: number;
          sadness?: number;
          anxiety?: number;
          anger?: number;
          joy?: number;
          created_at?: string; // Changed from timestamp
          full_features?: any | null; 
        };
        Relationships: [
          // Define relationships here if any
        ];
      };
    };
  };
};


