
import React, { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Workspace } from "@/hooks/useWorkspace";
import { toast } from "sonner";
import { Loader2, Image as ImageIcon, UploadCloud } from "lucide-react";

type WorkspaceEditFormProps = {
  workspace: Workspace;
  onSave: (updated: Partial<Workspace>) => void;
  onClose: () => void;
};

export const WorkspaceEditForm: React.FC<WorkspaceEditFormProps> = ({
  workspace,
  onSave,
  onClose,
}) => {
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [description, setDescription] = useState(workspace.description || "");
  const [loading, setLoading] = useState(false);

  // Previews
  const [logoPreview, setLogoPreview] = useState<string | null>(workspace.logo_url || null);
  const [imagePreview, setImagePreview] = useState<string | null>(workspace.image_url || null);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setLogoFile(file);
    if (file) setLogoPreview(URL.createObjectURL(file));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
    if (file) setImagePreview(URL.createObjectURL(file));
  };

  const uploadFile = async (file: File, path: string) => {
    // Ensure a public bucket exists (called "workspace-assets")
    // For simplicity, bucket creation is not handled here, assume it exists.
    const { data, error } = await supabase.storage.from("workspace-assets").upload(path, file, {
      cacheControl: "3600",
      upsert: true,
    });
    if (error) throw error;
    // Construct public URL
    const { data: pub } = supabase.storage.from("workspace-assets").getPublicUrl(path);
    return pub?.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let logoUrl = workspace.logo_url || null;
      let imageUrl = workspace.image_url || null;

      // Handle logo upload
      if (logoFile) {
        const path = `workspaces/${workspace.id}/logo_${Date.now()}`; 
        logoUrl = await uploadFile(logoFile, path);
      }

      // Handle image upload
      if (imageFile) {
        const path = `workspaces/${workspace.id}/image_${Date.now()}`;
        imageUrl = await uploadFile(imageFile, path);
      }

      // Update workspace in DB
      const { error } = await supabase
        .from("workspaces")
        .update({
          logo_url: logoUrl,
          image_url: imageUrl,
          description,
          updated_at: new Date().toISOString(),
        })
        .eq("id", workspace.id);

      if (error) throw error;
      toast.success("Workspace updated!");
      onSave({ logo_url: logoUrl, image_url: imageUrl, description });
      onClose();
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to update workspace");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Logo Upload */}
      <div>
        <Label>Logo</Label>
        <div className="flex items-center gap-4 mt-2">
          <div className="w-16 h-16 border rounded bg-muted flex items-center justify-center overflow-hidden">
            {logoPreview ? (
              <img src={logoPreview} alt="Logo preview" className="object-cover w-full h-full" />
            ) : (
              <ImageIcon className="text-muted-foreground" />
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => logoInputRef.current?.click()}
            className="gap-1"
          >
            <UploadCloud size={16} />
            Upload Logo
          </Button>
          <Input
            ref={logoInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleLogoChange}
          />
        </div>
      </div>
      {/* Image Upload */}
      <div>
        <Label>Image</Label>
        <div className="flex items-center gap-4 mt-2">
          <div className="w-24 h-16 border rounded bg-muted flex items-center justify-center overflow-hidden">
            {imagePreview ? (
              <img src={imagePreview} alt="Image preview" className="object-cover w-full h-full" />
            ) : (
              <ImageIcon className="text-muted-foreground" />
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => imageInputRef.current?.click()}
            className="gap-1"
          >
            <UploadCloud size={16} />
            Upload Image
          </Button>
          <Input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageChange}
          />
        </div>
      </div>
      {/* Description field */}
      <div>
        <Label htmlFor="workspace-description">Description</Label>
        <Textarea
          id="workspace-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Write a description for your workspace..."
        />
      </div>
      {/* Actions */}
      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={loading} className="bg-gold hover:bg-gold-dark text-white">
          {loading ? <Loader2 className="animate-spin h-4 w-4" /> : "Save"}
        </Button>
      </div>
    </form>
  );
};
