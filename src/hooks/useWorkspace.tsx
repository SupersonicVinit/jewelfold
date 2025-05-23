import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface Workspace {
  id: string;
  name: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
  description?: string; // ADDED
  logo_url?: string;    // ADDED
  image_url?: string;   // ADDED
  shared_portal_visibility: "public" | "private"; // ADDED FOR SHARED PORTAL SECTION
}

export interface WorkspaceMember {
  id: string;
  workspace_id: string;
  user_id: string;
  role: string;
  created_at: string;
  updated_at: string;
}

export function useWorkspace() {
  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace | null>(null);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Fetch workspaces the user belongs to
  const fetchWorkspaces = async () => {
    if (!user) {
      setWorkspaces([]);
      setCurrentWorkspace(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // Get all workspaces where the user is owner
      const { data: ownedWorkspaces, error: ownedError } = await supabase
        .from('workspaces')
        .select('*')
        .eq('owner_id', user.id);

      if (ownedError) throw ownedError;

      // Get all workspaces where the user is a member
      const { data: membershipData, error: membershipError } = await supabase
        .from('workspace_members')
        .select('workspace_id')
        .eq('user_id', user.id);

      if (membershipError) throw membershipError;

      // Fetch details for workspaces where user is a member
      let memberWorkspaces: Workspace[] = [];
      if (membershipData && membershipData.length > 0) {
        const workspaceIds = membershipData.map(m => m.workspace_id);
        
        const { data: memberWorkspacesData, error: memberWorkspacesError } = await supabase
          .from('workspaces')
          .select('*')
          .in('id', workspaceIds);

        if (memberWorkspacesError) throw memberWorkspacesError;
        memberWorkspaces = memberWorkspacesData || [];
      }

      // Combine and deduplicate workspaces
      const allWorkspaces = [...(ownedWorkspaces || []), ...memberWorkspaces];
      const uniqueWorkspaces = allWorkspaces.filter((workspace, index, self) =>
        index === self.findIndex(w => w.id === workspace.id)
      );

      setWorkspaces(uniqueWorkspaces);
      
      // Set current workspace (use the first one if none selected)
      if (uniqueWorkspaces.length > 0) {
        const storedWorkspaceId = localStorage.getItem('currentWorkspaceId');
        const workspaceToUse = uniqueWorkspaces.find(w => w.id === storedWorkspaceId) || uniqueWorkspaces[0];
        setCurrentWorkspace(workspaceToUse);
        
        // Store selected workspace in localStorage
        if (workspaceToUse) {
          localStorage.setItem('currentWorkspaceId', workspaceToUse.id);
        }
      }
    } catch (error) {
      console.error('Error fetching workspaces:', error);
      toast.error('Failed to load workspaces');
    } finally {
      setLoading(false);
    }
  };

  // Switch to a different workspace
  const switchWorkspace = (workspaceId: string) => {
    const workspace = workspaces.find(w => w.id === workspaceId);
    if (workspace) {
      setCurrentWorkspace(workspace);
      localStorage.setItem('currentWorkspaceId', workspaceId);
      toast.success(`Switched to workspace: ${workspace.name}`);
    }
  };

  // Create a new workspace
  const createWorkspace = async (name: string) => {
    if (!user) {
      toast.error('You must be logged in to create a workspace');
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('workspaces')
        .insert({ name, owner_id: user.id })
        .select()
        .single();

      if (error) throw error;
      
      await fetchWorkspaces();
      
      toast.success('Workspace created successfully');
      return data;
    } catch (error) {
      console.error('Error creating workspace:', error);
      toast.error('Failed to create workspace');
      return null;
    }
  };

  // Update workspace details - now accepts partial updates
  const updateWorkspace = async (id: string, updateObj: Partial<Omit<Workspace, "id">>) => {
    try {
      const { error } = await supabase
        .from('workspaces')
        .update({ ...updateObj, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;
      
      await fetchWorkspaces();
      toast.success('Workspace updated successfully');
      return true;
    } catch (error) {
      console.error('Error updating workspace:', error);
      toast.error('Failed to update workspace');
      return false;
    }
  };

  // Fetch workspaces when the user changes
  useEffect(() => {
    fetchWorkspaces();
  }, [user]);

  return {
    currentWorkspace,
    workspaces,
    loading,
    fetchWorkspaces,
    switchWorkspace,
    createWorkspace,
    updateWorkspace
  };
}
