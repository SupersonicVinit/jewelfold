
export interface Collection {
  id: string;
  name: string;
  description: string | null;
  cover_image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface CollectionFormData {
  name: string;
  description?: string;
  cover_image?: File | null;
}
