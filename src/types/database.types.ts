export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "citizen" | "admin";

export type ComplaintStatus = "pending" | "in_progress" | "resolved";

export type ComplaintPriority = "low" | "medium" | "high" | "critical";

export type ComplaintCategory =
  | "road_potholes"
  | "garbage"
  | "street_lights"
  | "water"
  | "drainage"
  | "other";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          auth_user_id: string;
          name: string;
          email: string;
          phone: string | null;
          role: UserRole;
          created_at: string;
        };
        Insert: {
          id?: string;
          auth_user_id: string;
          name: string;
          email: string;
          phone?: string | null;
          role?: UserRole;
          created_at?: string;
        };
        Update: {
          id?: string;
          auth_user_id?: string;
          name?: string;
          email?: string;
          phone?: string | null;
          role?: UserRole;
          created_at?: string;
        };
        Relationships: [];
      };
      departments: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          status: "active" | "inactive";
          head_name: string | null;
          contact_email: string | null;
          contact_phone: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          status?: "active" | "inactive";
          head_name?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          status?: "active" | "inactive";
          head_name?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      complaints: {
        Row: {
          id: string;
          user_id: string;
          description: string;
          image_url: string | null;
          latitude: number;
          longitude: number;
          address: string | null;
          category: ComplaintCategory;
          ai_confidence: number | null;
          suggested_department: string | null;
          department_id: string | null;
          status: ComplaintStatus;
          priority: ComplaintPriority;
          duplicate_of: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          description: string;
          image_url?: string | null;
          latitude: number;
          longitude: number;
          address?: string | null;
          category: ComplaintCategory;
          ai_confidence?: number | null;
          suggested_department?: string | null;
          department_id?: string | null;
          status?: ComplaintStatus;
          priority?: ComplaintPriority;
          duplicate_of?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          description?: string;
          image_url?: string | null;
          latitude?: number;
          longitude?: number;
          address?: string | null;
          category?: ComplaintCategory;
          ai_confidence?: number | null;
          suggested_department?: string | null;
          department_id?: string | null;
          status?: ComplaintStatus;
          priority?: ComplaintPriority;
          duplicate_of?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "complaints_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "complaints_department_id_fkey";
            columns: ["department_id"];
            isOneToOne: false;
            referencedRelation: "departments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "complaints_duplicate_of_fkey";
            columns: ["duplicate_of"];
            isOneToOne: false;
            referencedRelation: "complaints";
            referencedColumns: ["id"];
          }
        ];
      };
      complaint_activity: {
        Row: {
          id: string;
          complaint_id: string;
          actor_id: string;
          action: string;
          description: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          complaint_id: string;
          actor_id: string;
          action: string;
          description?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          complaint_id?: string;
          actor_id?: string;
          action?: string;
          description?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "complaint_activity_complaint_id_fkey";
            columns: ["complaint_id"];
            isOneToOne: false;
            referencedRelation: "complaints";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "complaint_activity_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      complaint_notes: {
        Row: {
          id: string;
          complaint_id: string;
          author_id: string;
          text: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          complaint_id: string;
          author_id: string;
          text: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          complaint_id?: string;
          author_id?: string;
          text?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "complaint_notes_complaint_id_fkey";
            columns: ["complaint_id"];
            isOneToOne: false;
            referencedRelation: "complaints";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "complaint_notes_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          body: string;
          complaint_id: string | null;
          read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          body: string;
          complaint_id?: string | null;
          read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: string;
          title?: string;
          body?: string;
          complaint_id?: string | null;
          read?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_complaint_id_fkey";
            columns: ["complaint_id"];
            isOneToOne: false;
            referencedRelation: "complaints";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: {
      user_role: UserRole;
      complaint_status: ComplaintStatus;
      complaint_category: ComplaintCategory;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Department = Database["public"]["Tables"]["departments"]["Row"];
export type DBComplaint = Database["public"]["Tables"]["complaints"]["Row"];
export type ComplaintActivity = Database["public"]["Tables"]["complaint_activity"]["Row"];
export type ComplaintNote = Database["public"]["Tables"]["complaint_notes"]["Row"];
export type DBNotification = Database["public"]["Tables"]["notifications"]["Row"];
