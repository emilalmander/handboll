
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "custom_situations": {
                  Row: {
                    "category": string,"created_at": string,"description": string | null,"id": string,"my_focus": string | null,"questions": (string)[],"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category": string,"created_at"?: string,"description"?: string | null,"id"?: string,"my_focus"?: string | null,"questions"?: (string)[],"title": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "category"?: string,"created_at"?: string,"description"?: string | null,"id"?: string,"my_focus"?: string | null,"questions"?: (string)[],"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"focus_areas": {
                  Row: {
                    "approach": string | null,"area": string,"created_at": string,"custom_situation_id": string | null,"end_reflection": string | null,"ended_at": string | null,"how": string | null,"id": string,"level": string,"review_on": string | null,"situation_slug": string | null,"started_on": string,"title": string,"updated_at": string,"user_id": string,"what": string | null,"why": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "approach"?: string | null,"area": string,"created_at"?: string,"custom_situation_id"?: string | null,"end_reflection"?: string | null,"ended_at"?: string | null,"how"?: string | null,"id"?: string,"level": string,"review_on"?: string | null,"situation_slug"?: string | null,"started_on"?: string,"title": string,"updated_at"?: string,"user_id"?: string,"what"?: string | null,"why"?: string | null
                  }
                  Update: {
                    "approach"?: string | null,"area"?: string,"created_at"?: string,"custom_situation_id"?: string | null,"end_reflection"?: string | null,"ended_at"?: string | null,"how"?: string | null,"id"?: string,"level"?: string,"review_on"?: string | null,"situation_slug"?: string | null,"started_on"?: string,"title"?: string,"updated_at"?: string,"user_id"?: string,"what"?: string | null,"why"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "focus_areas_custom_situation_id_user_id_fkey"
      columns: ["custom_situation_id","user_id"]
isOneToOne: false
      referencedRelation: "custom_situations"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"identity_snapshots": {
                  Row: {
                    "captured_at": string,"id": string,"player_type": string | null,"signature": string | null,"strengths": (string)[],"team_contribution": string | null,"teammate_perception": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "captured_at"?: string,"id"?: string,"player_type"?: string | null,"signature"?: string | null,"strengths"?: (string)[],"team_contribution"?: string | null,"teammate_perception"?: string | null,"user_id": string
                  }
                  Update: {
                    "captured_at"?: string,"id"?: string,"player_type"?: string | null,"signature"?: string | null,"strengths"?: (string)[],"team_contribution"?: string | null,"teammate_perception"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"match_notes": {
                  Row: {
                    "category": string,"content": string,"created_at": string,"id": string,"linked_note_id": string | null,"match_id": string,"position": number,"situation_slug": string | null,"title": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category": string,"content"?: string,"created_at"?: string,"id"?: string,"linked_note_id"?: string | null,"match_id": string,"position"?: number,"situation_slug"?: string | null,"title"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "category"?: string,"content"?: string,"created_at"?: string,"id"?: string,"linked_note_id"?: string | null,"match_id"?: string,"position"?: number,"situation_slug"?: string | null,"title"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "match_notes_linked_note_id_user_id_fkey"
      columns: ["linked_note_id","user_id"]
isOneToOne: false
      referencedRelation: "match_notes"
      referencedColumns: ["id","user_id"]
    },{
      foreignKeyName: "match_notes_match_id_user_id_fkey"
      columns: ["match_id","user_id"]
isOneToOne: false
      referencedRelation: "matches"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"match_reflections": {
                  Row: {
                    "created_at": string,"did_well": string | null,"focus_area_id": string | null,"focus_outcome": string | null,"match_id": string,"opponent_insight": string | null,"take_forward": string | null,"unsolved": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"did_well"?: string | null,"focus_area_id"?: string | null,"focus_outcome"?: string | null,"match_id": string,"opponent_insight"?: string | null,"take_forward"?: string | null,"unsolved"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"did_well"?: string | null,"focus_area_id"?: string | null,"focus_outcome"?: string | null,"match_id"?: string,"opponent_insight"?: string | null,"take_forward"?: string | null,"unsolved"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "match_reflections_focus_area_id_user_id_fkey"
      columns: ["focus_area_id","user_id"]
isOneToOne: false
      referencedRelation: "focus_areas"
      referencedColumns: ["id","user_id"]
    },{
      foreignKeyName: "match_reflections_match_id_user_id_fkey"
      columns: ["match_id","user_id"]
isOneToOne: false
      referencedRelation: "matches"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"matches": {
                  Row: {
                    "created_at": string,"focus_area_id": string | null,"id": string,"match_date": string,"my_focus": string | null,"opponent": string,"updated_at": string,"user_id": string,"venue": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"focus_area_id"?: string | null,"id"?: string,"match_date": string,"my_focus"?: string | null,"opponent": string,"updated_at"?: string,"user_id"?: string,"venue"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"focus_area_id"?: string | null,"id"?: string,"match_date"?: string,"my_focus"?: string | null,"opponent"?: string,"updated_at"?: string,"user_id"?: string,"venue"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "matches_focus_area_id_user_id_fkey"
      columns: ["focus_area_id","user_id"]
isOneToOne: false
      referencedRelation: "focus_areas"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"nudge_dismissals": {
                  Row: {
                    "dismissed_at": string,"nudge_key": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "dismissed_at"?: string,"nudge_key": string,"user_id"?: string
                  }
                  Update: {
                    "dismissed_at"?: string,"nudge_key"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"play_tries": {
                  Row: {
                    "context": string,"created_at": string,"id": string,"note": string | null,"outcome": string,"play_id": string,"training_session_id": string | null,"tried_on": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "context": string,"created_at"?: string,"id"?: string,"note"?: string | null,"outcome": string,"play_id": string,"training_session_id"?: string | null,"tried_on"?: string,"user_id"?: string
                  }
                  Update: {
                    "context"?: string,"created_at"?: string,"id"?: string,"note"?: string | null,"outcome"?: string,"play_id"?: string,"training_session_id"?: string | null,"tried_on"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "play_tries_play_id_user_id_fkey"
      columns: ["play_id","user_id"]
isOneToOne: false
      referencedRelation: "teammate_plays"
      referencedColumns: ["id","user_id"]
    },{
      foreignKeyName: "play_tries_training_session_id_user_id_fkey"
      columns: ["training_session_id","user_id"]
isOneToOne: false
      referencedRelation: "training_sessions"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"player_identity": {
                  Row: {
                    "created_at": string,"player_type": string | null,"signature": string | null,"team_contribution": string | null,"teammate_perception": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"player_type"?: string | null,"signature"?: string | null,"team_contribution"?: string | null,"teammate_perception"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"player_type"?: string | null,"signature"?: string | null,"team_contribution"?: string | null,"teammate_perception"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"player_traits": {
                  Row: {
                    "archived_at": string | null,"created_at": string,"id": string,"kind": string,"note": string | null,"text": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "archived_at"?: string | null,"created_at"?: string,"id"?: string,"kind": string,"note"?: string | null,"text": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "archived_at"?: string | null,"created_at"?: string,"id"?: string,"kind"?: string,"note"?: string | null,"text"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"profiles": {
                  Row: {
                    "attack_positions": (string)[],"attack_primary": string | null,"birth_year": number | null,"created_at": string,"defense_positions": (string)[],"defense_primary": string | null,"display_name": string,"handedness": string | null,"id": string,"onboarded_at": string | null,"privacy_ack_at": string | null,"role": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "attack_positions"?: (string)[],"attack_primary"?: string | null,"birth_year"?: number | null,"created_at"?: string,"defense_positions"?: (string)[],"defense_primary"?: string | null,"display_name"?: string,"handedness"?: string | null,"id": string,"onboarded_at"?: string | null,"privacy_ack_at"?: string | null,"role"?: string,"updated_at"?: string
                  }
                  Update: {
                    "attack_positions"?: (string)[],"attack_primary"?: string | null,"birth_year"?: number | null,"created_at"?: string,"defense_positions"?: (string)[],"defense_primary"?: string | null,"display_name"?: string,"handedness"?: string | null,"id"?: string,"onboarded_at"?: string | null,"privacy_ack_at"?: string | null,"role"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"teammate_plays": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"note": string | null,"status": string,"teammate_id": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"note"?: string | null,"status"?: string,"teammate_id": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"note"?: string | null,"status"?: string,"teammate_id"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "teammate_plays_teammate_id_user_id_fkey"
      columns: ["teammate_id","user_id"]
isOneToOne: false
      referencedRelation: "teammates"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"teammates": {
                  Row: {
                    "created_at": string,"handedness": string | null,"id": string,"name": string | null,"position": string | null,"role": string | null,"shirt_number": number | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"handedness"?: string | null,"id"?: string,"name"?: string | null,"position"?: string | null,"role"?: string | null,"shirt_number"?: number | null,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"handedness"?: string | null,"id"?: string,"name"?: string | null,"position"?: string | null,"role"?: string | null,"shirt_number"?: number | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"training_sessions": {
                  Row: {
                    "content_tags": (string)[],"created_at": string,"custom_situation_id": string | null,"focus_area_id": string | null,"focus_title": string,"id": string,"intention": string | null,"outcome": string | null,"reflection": string | null,"session_date": string,"situation_slug": string | null,"teammate_play_id": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "content_tags"?: (string)[],"created_at"?: string,"custom_situation_id"?: string | null,"focus_area_id"?: string | null,"focus_title": string,"id"?: string,"intention"?: string | null,"outcome"?: string | null,"reflection"?: string | null,"session_date"?: string,"situation_slug"?: string | null,"teammate_play_id"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "content_tags"?: (string)[],"created_at"?: string,"custom_situation_id"?: string | null,"focus_area_id"?: string | null,"focus_title"?: string,"id"?: string,"intention"?: string | null,"outcome"?: string | null,"reflection"?: string | null,"session_date"?: string,"situation_slug"?: string | null,"teammate_play_id"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "training_sessions_custom_situation_id_user_id_fkey"
      columns: ["custom_situation_id","user_id"]
isOneToOne: false
      referencedRelation: "custom_situations"
      referencedColumns: ["id","user_id"]
    },{
      foreignKeyName: "training_sessions_focus_area_id_user_id_fkey"
      columns: ["focus_area_id","user_id"]
isOneToOne: false
      referencedRelation: "focus_areas"
      referencedColumns: ["id","user_id"]
    },{
      foreignKeyName: "training_sessions_teammate_play_id_user_id_fkey"
      columns: ["teammate_play_id","user_id"]
isOneToOne: false
      referencedRelation: "teammate_plays"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"weekly_plan_items": {
                  Row: {
                    "created_at": string,"custom_situation_id": string | null,"focus_area_id": string | null,"how": string | null,"id": string,"plan_id": string,"position": number,"situation_slug": string | null,"title": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"custom_situation_id"?: string | null,"focus_area_id"?: string | null,"how"?: string | null,"id"?: string,"plan_id": string,"position"?: number,"situation_slug"?: string | null,"title": string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"custom_situation_id"?: string | null,"focus_area_id"?: string | null,"how"?: string | null,"id"?: string,"plan_id"?: string,"position"?: number,"situation_slug"?: string | null,"title"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "weekly_plan_items_custom_situation_id_user_id_fkey"
      columns: ["custom_situation_id","user_id"]
isOneToOne: false
      referencedRelation: "custom_situations"
      referencedColumns: ["id","user_id"]
    },{
      foreignKeyName: "weekly_plan_items_focus_area_id_user_id_fkey"
      columns: ["focus_area_id","user_id"]
isOneToOne: false
      referencedRelation: "focus_areas"
      referencedColumns: ["id","user_id"]
    },{
      foreignKeyName: "weekly_plan_items_plan_id_user_id_fkey"
      columns: ["plan_id","user_id"]
isOneToOne: false
      referencedRelation: "weekly_plans"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"weekly_plans": {
                  Row: {
                    "created_at": string,"id": string,"intention": string | null,"look_back": string | null,"updated_at": string,"user_id": string,"week_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"intention"?: string | null,"look_back"?: string | null,"updated_at"?: string,"user_id"?: string,"week_start": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"intention"?: string | null,"look_back"?: string | null,"updated_at"?: string,"user_id"?: string,"week_start"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "delete_my_account":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"export_my_data":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"promote_focus":
{ Args: { "target": string }; Returns: undefined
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
