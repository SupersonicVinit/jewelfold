import { supabase } from '@/integrations/supabase/client';
import { Collection, CollectionFormData } from '@/types/collection';

export async function getCollections(workspaceIdArg?: string): Promise<Collection[]> {
  // Get current workspace ID
  const workspaceId = workspaceIdArg || localStorage.getItem('currentWorkspaceId');
  
  try {
    let query = supabase
      .from('collections')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (workspaceId) {
      query = query.eq('workspace_id', workspaceId);
    }
    
    const { data, error } = await query;

    if (error) {
      console.error('Error fetching collections:', error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching collections:', error);
    throw error;
  }
}

export async function getCollectionById(id: string): Promise<Collection | null> {
  const { data, error } = await supabase
    .from('collections')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    console.error('Error fetching collection:', error);
    throw error;
  }

  return data;
}

export async function createCollection(collectionData: CollectionFormData): Promise<Collection> {
  // Get current workspace ID
  const workspaceId = localStorage.getItem('currentWorkspaceId');
  
  if (!workspaceId) {
    // If no workspace is found, fetch the first available workspace
    const { data: workspaces } = await supabase
      .from('workspaces')
      .select('id')
      .limit(1);
      
    if (workspaces && workspaces.length > 0) {
      localStorage.setItem('currentWorkspaceId', workspaces[0].id);
    } else {
      throw new Error("No workspace found");
    }
  }
  
  const { name, description, cover_image } = collectionData;
  
  // First create the collection
  const { data: collection, error: collectionError } = await supabase
    .from('collections')
    .insert({
      name,
      description: description || null,
      workspace_id: localStorage.getItem('currentWorkspaceId')
    })
    .select()
    .single();

  if (collectionError) {
    console.error('Error creating collection:', collectionError);
    throw collectionError;
  }

  // If there's a cover image, upload it
  if (cover_image) {
    const filename = `${collection.id}-${Date.now()}-${cover_image.name}`;
    const { error: storageError } = await supabase.storage
      .from('collections')
      .upload(filename, cover_image);

    if (storageError) {
      console.error('Error uploading cover image:', storageError);
      throw storageError;
    }

    // Get the public URL
    const { data: publicUrl } = supabase.storage
      .from('collections')
      .getPublicUrl(filename);

    // Update the collection with the cover image URL
    const { error: updateError } = await supabase
      .from('collections')
      .update({ cover_image_url: publicUrl.publicUrl })
      .eq('id', collection.id);

    if (updateError) {
      console.error('Error updating collection with cover image:', updateError);
      throw updateError;
    }

    collection.cover_image_url = publicUrl.publicUrl;
  }

  return collection;
}

export async function updateCollection(id: string, collectionData: CollectionFormData): Promise<Collection> {
  const { name, description, cover_image } = collectionData;

  const updates = {
    name,
    description: description || null
  };

  // If there's a new cover image, upload it
  if (cover_image) {
    const filename = `${id}-${Date.now()}-${cover_image.name}`;
    const { error: storageError } = await supabase.storage
      .from('collections')
      .upload(filename, cover_image);

    if (storageError) {
      console.error('Error uploading cover image:', storageError);
      throw storageError;
    }

    // Get the public URL
    const { data: publicUrl } = supabase.storage
      .from('collections')
      .getPublicUrl(filename);

    updates['cover_image_url'] = publicUrl.publicUrl;
  }

  // Update the collection
  const { data, error } = await supabase
    .from('collections')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating collection:', error);
    throw error;
  }

  return data;
}

export async function deleteCollection(id: string): Promise<void> {
  const { error } = await supabase
    .from('collections')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting collection:', error);
    throw error;
  }
}

export async function addProductToCollection(collectionId: string, productId: string): Promise<void> {
  const { error } = await supabase
    .from('product_collections')
    .insert({
      collection_id: collectionId,
      product_id: productId
    });

  if (error) {
    console.error('Error adding product to collection:', error);
    throw error;
  }
}

export async function removeProductFromCollection(collectionId: string, productId: string): Promise<void> {
  const { error } = await supabase
    .from('product_collections')
    .delete()
    .eq('collection_id', collectionId)
    .eq('product_id', productId);

  if (error) {
    console.error('Error removing product from collection:', error);
    throw error;
  }
}

export async function getProductsInCollection(collectionId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('product_collections')
    .select('product_id')
    .eq('collection_id', collectionId);

  if (error) {
    console.error('Error fetching products in collection:', error);
    throw error;
  }

  return data.map(item => item.product_id);
}
