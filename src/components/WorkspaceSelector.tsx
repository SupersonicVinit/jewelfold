
import React, { useState } from 'react';
import { useWorkspace } from '@/hooks/useWorkspace';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Building, ChevronDown, Edit, Plus, Loader2 } from 'lucide-react'; // ADDED Loader2 import
import { WorkspaceEditForm } from './WorkspaceEditForm';

export function WorkspaceSelector() {
  const { currentWorkspace, workspaces, switchWorkspace, createWorkspace, updateWorkspace, fetchWorkspaces } = useWorkspace(); // ADDED fetchWorkspaces
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [editWorkspaceId, setEditWorkspaceId] = useState<string | null>(null);
  const [editWorkspaceName, setEditWorkspaceName] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const [editWorkspace, setEditWorkspace] = useState<any | null>(null);

  const handleCreateWorkspace = async () => {
    if (newWorkspaceName.trim()) {
      await createWorkspace(newWorkspaceName.trim());
      setNewWorkspaceName('');
      setIsCreateDialogOpen(false);
    }
  };

  const handleEditWorkspace = async () => {
    if (editWorkspaceId && editWorkspaceName.trim()) {
      await updateWorkspace(editWorkspaceId, { name: editWorkspaceName.trim() });
      setEditWorkspaceId(null);
      setEditWorkspaceName('');
      setIsEditDialogOpen(false);
    }
  };

  const openEditDialog = (workspace: any) => {
    setEditWorkspaceId(workspace.id);
    setEditWorkspaceName(workspace.name);
    setEditWorkspace(workspace);
    setIsEditDialogOpen(true);
  };

  if (!currentWorkspace) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Building size={16} />
                <span className="max-w-[150px] truncate">{currentWorkspace.name}</span>
                <ChevronDown size={16} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {workspaces.map((workspace) => (
                <DropdownMenuItem
                  key={workspace.id}
                  className="flex items-center justify-between"
                  onClick={() => switchWorkspace(workspace.id)}
                >
                  <span className={workspace.id === currentWorkspace.id ? "font-medium" : ""}>
                    {workspace.name}
                  </span>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-6 w-6 p-0" 
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditDialog(workspace);
                    }}
                  >
                    <Edit size={14} />
                  </Button>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DialogTrigger asChild>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.preventDefault();
                    setIsCreateDialogOpen(true);
                  }}
                  className="flex items-center gap-2"
                >
                  <Plus size={16} />
                  <span>New Workspace</span>
                </DropdownMenuItem>
              </DialogTrigger>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Create Workspace Dialog */}
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Workspace</DialogTitle>
              <DialogDescription>
                Create a new workspace to organize your products and collections.
              </DialogDescription>
            </DialogHeader>
            <div className="my-4">
              <Label htmlFor="workspace-name">Workspace Name</Label>
              <Input
                id="workspace-name"
                value={newWorkspaceName}
                onChange={(e) => setNewWorkspaceName(e.target.value)}
                placeholder="My Workspace"
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateWorkspace} className="bg-gold hover:bg-gold-dark text-white">
                Create Workspace
              </Button>
            </DialogFooter>
          </DialogContent>

          {/* Edit Workspace Dialog - now uses WorkspaceEditForm */}
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Workspace</DialogTitle>
              <DialogDescription>
                Update workspace logo, image, name, and description.
              </DialogDescription>
            </DialogHeader>
            {editWorkspace ? (
              <WorkspaceEditForm
                workspace={editWorkspace}
                onSave={() => {
                  // After saving, refresh workspaces and close dialog
                  setIsEditDialogOpen(false);
                  setEditWorkspace(null);
                  fetchWorkspaces(); // FIXED: use fetchWorkspaces from hook
                }}
                onClose={() => {
                  setIsEditDialogOpen(false);
                  setEditWorkspace(null);
                }}
              />
            ) : (
              <div className="py-8 flex justify-center">
                <Loader2 className="animate-spin" />
              </div>
            )}
          </DialogContent>
        </Dialog>
      </Dialog>
    </div>
  );
}

