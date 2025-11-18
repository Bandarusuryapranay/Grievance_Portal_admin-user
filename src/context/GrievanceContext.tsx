import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import { Grievance, Comment } from '../types';

interface GrievanceContextType {
  grievances: Grievance[];
  loading: boolean;
  addGrievance: (grievance: Omit<Grievance, 'id' | 'createdAt' | 'updatedAt' | 'submittedByName' | 'assignedToName' | 'comments'>) => Promise<void>;
  updateGrievance: (id: string, updates: Partial<Grievance>) => Promise<void>;
  deleteGrievance: (id: string) => Promise<void>;
  addComment: (grievanceId: string, text: string) => Promise<void>;
  fetchGrievances: () => Promise<void>;
}

const GrievanceContext = createContext<GrievanceContextType | undefined>(undefined);

export const GrievanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [grievances, setGrievances] = useState<Grievance[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchGrievances = async () => {
    if (!user) {
      setGrievances([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // Fetch grievances with profile information
      const { data: grievancesData, error: grievancesError } = await supabase
        .from('grievances')
        .select(`
          *,
          submitted_profile:profiles!grievances_submitted_by_fkey(name),
          assigned_profile:profiles!grievances_assigned_to_fkey(name)
        `)
        .order('created_at', { ascending: false });

      if (grievancesError) {
        console.error('Error fetching grievances:', grievancesError);
        return;
      }

      // Fetch comments for all grievances
      const grievanceIds = grievancesData?.map(g => g.id) || [];
      const { data: commentsData, error: commentsError } = await supabase
        .from('grievance_comments')
        .select(`
          *,
          author:profiles!grievance_comments_author_id_fkey(name)
        `)
        .in('grievance_id', grievanceIds)
        .order('created_at', { ascending: true });

      if (commentsError) {
        console.error('Error fetching comments:', commentsError);
      }

      // Group comments by grievance ID
      const commentsByGrievance: { [key: string]: Comment[] } = {};
      commentsData?.forEach(comment => {
        if (!commentsByGrievance[comment.grievance_id]) {
          commentsByGrievance[comment.grievance_id] = [];
        }
        commentsByGrievance[comment.grievance_id].push({
          id: comment.id,
          text: comment.text,
          author: comment.author_id,
          authorName: comment.author?.name || 'Unknown',
          createdAt: comment.created_at
        });
      });

      // Transform data to match our types
      const transformedGrievances: Grievance[] = grievancesData?.map(g => ({
        id: g.id,
        title: g.title,
        description: g.description,
        category: g.category,
        priority: g.priority,
        status: g.status,
        submittedBy: g.submitted_by,
        submittedByName: g.submitted_profile?.name || 'Unknown',
        assignedTo: g.assigned_to || undefined,
        assignedToName: g.assigned_profile?.name || undefined,
        department: g.department,
        createdAt: g.created_at,
        updatedAt: g.updated_at,
        attachments: g.attachments || undefined,
        comments: commentsByGrievance[g.id] || []
      })) || [];

      setGrievances(transformedGrievances);
    } catch (error) {
      console.error('Error in fetchGrievances:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGrievances();
  }, [user]);

  const addGrievance = async (grievanceData: Omit<Grievance, 'id' | 'createdAt' | 'updatedAt' | 'submittedByName' | 'assignedToName' | 'comments'>) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('grievances')
        .insert({
          title: grievanceData.title,
          description: grievanceData.description,
          category: grievanceData.category,
          priority: grievanceData.priority,
          status: grievanceData.status,
          submitted_by: user.id,
          department: grievanceData.department,
          attachments: grievanceData.attachments || null
        })
        .select()
        .single();

      if (error) {
        console.error('Error adding grievance:', error);
        throw error;
      }

      // Refresh grievances list
      await fetchGrievances();
    } catch (error) {
      console.error('Error in addGrievance:', error);
      throw error;
    }
  };

  const updateGrievance = async (id: string, updates: Partial<Grievance>) => {
    try {
      const updateData: any = {};
      
      if (updates.status) updateData.status = updates.status;
      if (updates.assignedTo) updateData.assigned_to = updates.assignedTo;
      if (updates.priority) updateData.priority = updates.priority;
      if (updates.title) updateData.title = updates.title;
      if (updates.description) updateData.description = updates.description;
      if (updates.category) updateData.category = updates.category;
      if (updates.department) updateData.department = updates.department;

      const { error } = await supabase
        .from('grievances')
        .update(updateData)
        .eq('id', id);

      if (error) {
        console.error('Error updating grievance:', error);
        throw error;
      }

      // Refresh grievances list
      await fetchGrievances();
    } catch (error) {
      console.error('Error in updateGrievance:', error);
      throw error;
    }
  };

  const deleteGrievance = async (id: string) => {
    try {
      const { error } = await supabase
        .from('grievances')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting grievance:', error);
        throw error;
      }

      // Refresh grievances list
      await fetchGrievances();
    } catch (error) {
      console.error('Error in deleteGrievance:', error);
      throw error;
    }
  };

  const addComment = async (grievanceId: string, text: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('grievance_comments')
        .insert({
          grievance_id: grievanceId,
          author_id: user.id,
          text: text
        });

      if (error) {
        console.error('Error adding comment:', error);
        throw error;
      }

      // Refresh grievances list to get updated comments
      await fetchGrievances();
    } catch (error) {
      console.error('Error in addComment:', error);
      throw error;
    }
  };

  return (
    <GrievanceContext.Provider value={{
      grievances,
      loading,
      addGrievance,
      updateGrievance,
      deleteGrievance,
      addComment,
      fetchGrievances
    }}>
      {children}
    </GrievanceContext.Provider>
  );
};

export const useGrievances = () => {
  const context = useContext(GrievanceContext);
  if (context === undefined) {
    throw new Error('useGrievances must be used within a GrievanceProvider');
  }
  return context;
};