export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          name: string
          role: 'citizen' | 'department_admin' | 'super_admin'
          department: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          name: string
          role?: 'citizen' | 'department_admin' | 'super_admin'
          department?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          role?: 'citizen' | 'department_admin' | 'super_admin'
          department?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      grievances: {
        Row: {
          id: string
          title: string
          description: string
          category: string
          priority: 'low' | 'medium' | 'high' | 'urgent'
          status: 'submitted' | 'under_review' | 'in_progress' | 'resolved' | 'closed'
          submitted_by: string
          assigned_to: string | null
          department: string
          attachments: string[] | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          category: string
          priority?: 'low' | 'medium' | 'high' | 'urgent'
          status?: 'submitted' | 'under_review' | 'in_progress' | 'resolved' | 'closed'
          submitted_by: string
          assigned_to?: string | null
          department: string
          attachments?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          category?: string
          priority?: 'low' | 'medium' | 'high' | 'urgent'
          status?: 'submitted' | 'under_review' | 'in_progress' | 'resolved' | 'closed'
          submitted_by?: string
          assigned_to?: string | null
          department?: string
          attachments?: string[] | null
          created_at?: string
          updated_at?: string
        }
      }
      grievance_comments: {
        Row: {
          id: string
          grievance_id: string
          author_id: string
          text: string
          created_at: string
        }
        Insert: {
          id?: string
          grievance_id: string
          author_id: string
          text: string
          created_at?: string
        }
        Update: {
          id?: string
          grievance_id?: string
          author_id?: string
          text?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'citizen' | 'department_admin' | 'super_admin'
      grievance_priority: 'low' | 'medium' | 'high' | 'urgent'
      grievance_status: 'submitted' | 'under_review' | 'in_progress' | 'resolved' | 'closed'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}