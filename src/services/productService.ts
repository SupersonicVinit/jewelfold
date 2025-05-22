import { Product, ProductFormData, Certificate, ProductImage, Gemstone } from "@/types/product";
import { generateId } from "@/utils/fileUtils";
import { supabase } from "@/integrations/supabase/client";

// Save a product to Supabase
export const saveProduct = async (productData: ProductFormData, workspaceId?: string): Promise<Product> => {
  try {
    // First upload any images to Supabase storage
    const processedImages = await Promise.all(
      productData.images.map(async (image) => {
        if (image.file) {
          const fileName = `${generateId()}-${image.file.name.replace(/\s+/g, '-')}`;
          const { data, error } = await supabase.storage
            .from('product_files')
            .upload(fileName, image.file);

          if (error) throw error;

          const { data: urlData } = supabase.storage
            .from('product_files')
            .getPublicUrl(fileName);

          return {
            id: image.id,
            url: urlData.publicUrl
          };
        }
        return { id: image.id, url: image.url };
      })
    );

    // Process certificates if any
    const processedCertificates = await Promise.all(
      productData.certificates.map(async (cert) => {
        if (cert.file) {
          const fileName = `certificates/${generateId()}-${cert.file.name.replace(/\s+/g, '-')}`;
          const { data, error } = await supabase.storage
            .from('product_files')
            .upload(fileName, cert.file);

          if (error) throw error;

          const { data: urlData } = supabase.storage
            .from('product_files')
            .getPublicUrl(fileName);

          return {
            id: cert.id,
            name: cert.name,
            url: urlData.publicUrl
          };
        }
        return { id: cert.id, name: cert.name, url: cert.url };
      })
    );

    // Get the current workspace ID if not provided
    if (!workspaceId) {
      const storedWorkspaceId = localStorage.getItem('currentWorkspaceId');
      if (!storedWorkspaceId) {
        // If no workspace is found, fetch the first available workspace
        const { data: workspaces } = await supabase
          .from('workspaces')
          .select('id')
          .limit(1);
          
        if (workspaces && workspaces.length > 0) {
          workspaceId = workspaces[0].id;
        } else {
          throw new Error("No workspace found");
        }
      } else {
        workspaceId = storedWorkspaceId;
      }
    }

    // Save product basic info
    const { data: product, error } = await supabase
      .from('products')
      .insert({
        name: productData.name,
        description: productData.description,
        price: productData.price,
        price_on_request: productData.priceOnRequest,
        material: productData.material,
        weight: productData.weight,
        karat: productData.karat,
        category: productData.category,
        status: productData.status,
        workspace_id: workspaceId
      })
      .select()
      .single();

    if (error) throw error;
    if (!product) throw new Error("Failed to create product");

    // Save product images
    if (processedImages.length > 0) {
      const { error: imagesError } = await supabase
        .from('product_images')
        .insert(
          processedImages.map(image => ({
            product_id: product.id,
            url: image.url
          }))
        );
      if (imagesError) throw imagesError;
    }

    // Save gemstones
    if (productData.gemstones.length > 0) {
      const { error: gemstonesError } = await supabase
        .from('product_gemstones')
        .insert(
          productData.gemstones.map(gemstone => ({
            product_id: product.id,
            name: gemstone.name,
            quantity: gemstone.quantity,
            weight: gemstone.weight,
            quality: gemstone.quality
          }))
        );
      if (gemstonesError) throw gemstonesError;
    }

    // Save certificates
    if (processedCertificates.length > 0) {
      const { error: certificatesError } = await supabase
        .from('product_certificates')
        .insert(
          processedCertificates.map(cert => ({
            product_id: product.id,
            name: cert.name,
            url: cert.url
          }))
        );
      if (certificatesError) throw certificatesError;
    }

    // Return the complete product
    return {
      ...productData,
      id: product.id,
      createdAt: new Date(product.created_at),
      updatedAt: new Date(product.updated_at),
      images: processedImages.map(img => ({ 
        id: img.id, 
        url: img.url 
      })),
      certificates: processedCertificates
    };
  } catch (error) {
    console.error('Error saving product:', error);
    throw error;
  }
};

// Get all products from Supabase
export const getProducts = async (workspaceIdArg?: string): Promise<Product[]> => {
  try {
    // Get current workspace ID
    const workspaceId = workspaceIdArg || localStorage.getItem('currentWorkspaceId');
    
    // Fetch products for the current workspace
    let query = supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (workspaceId) {
      query = query.eq('workspace_id', workspaceId);
    }
    
    const { data: products, error } = await query;

    if (error) throw error;
    if (!products) return [];

    const enhancedProducts = await Promise.all(
      products.map(async (product) => {
        // Get images
        const { data: images, error: imagesError } = await supabase
          .from('product_images')
          .select('*')
          .eq('product_id', product.id);

        if (imagesError) throw imagesError;

        // Get gemstones
        const { data: gemstones, error: gemstonesError } = await supabase
          .from('product_gemstones')
          .select('*')
          .eq('product_id', product.id);

        if (gemstonesError) throw gemstonesError;

        // Get certificates
        const { data: certificates, error: certificatesError } = await supabase
          .from('product_certificates')
          .select('*')
          .eq('product_id', product.id);

        if (certificatesError) throw certificatesError;

        return {
          id: product.id,
          name: product.name,
          description: product.description || '',
          price: product.price,
          priceOnRequest: product.price_on_request,
          material: product.material as any,
          weight: product.weight,
          karat: product.karat as any,
          category: product.category as any,
          status: product.status as any,
          createdAt: new Date(product.created_at),
          updatedAt: new Date(product.updated_at),
          images: images ? images.map((img): ProductImage => ({
            id: img.id,
            url: img.url
          })) : [],
          gemstones: gemstones ? gemstones.map((gem): Gemstone => ({
            name: gem.name,
            quantity: gem.quantity,
            weight: gem.weight || undefined,
            quality: gem.quality || undefined
          })) : [],
          certificates: certificates ? certificates.map((cert): Certificate => ({
            id: cert.id,
            name: cert.name,
            url: cert.url || undefined
          })) : []
        };
      })
    );

    return enhancedProducts;
  } catch (error) {
    console.error('Error getting products:', error);
    throw error;
  }
};

// Get a product by ID
export const getProductById = async (id: string, workspaceIdArg?: string): Promise<Product | undefined> => {
  try {
    // Check workspace id for filtering, but fetches are always scoped to ID
    const workspaceId = workspaceIdArg || localStorage.getItem('currentWorkspaceId');
    
    // Fetch product
    const { data: product, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return undefined; // Product not found
      }
      throw error;
    }

    if (!product) return undefined;

    // Get images
    const { data: images, error: imagesError } = await supabase
      .from('product_images')
      .select('*')
      .eq('product_id', product.id);

    if (imagesError) throw imagesError;

    // Get gemstones
    const { data: gemstones, error: gemstonesError } = await supabase
      .from('product_gemstones')
      .select('*')
      .eq('product_id', product.id);

    if (gemstonesError) throw gemstonesError;

    // Get certificates
    const { data: certificates, error: certificatesError } = await supabase
      .from('product_certificates')
      .select('*')
      .eq('product_id', product.id);

    if (certificatesError) throw certificatesError;

    return {
      id: product.id,
      name: product.name,
      description: product.description || '',
      price: product.price,
      priceOnRequest: product.price_on_request,
      material: product.material as any,
      weight: product.weight,
      karat: product.karat as any,
      category: product.category as any,
      status: product.status as any,
      createdAt: new Date(product.created_at),
      updatedAt: new Date(product.updated_at),
      images: images ? images.map((img): ProductImage => ({
        id: img.id,
        url: img.url
      })) : [],
      gemstones: gemstones ? gemstones.map((gem): Gemstone => ({
        name: gem.name,
        quantity: gem.quantity,
        weight: gem.weight || undefined,
        quality: gem.quality || undefined
      })) : [],
      certificates: certificates ? certificates.map((cert): Certificate => ({
        id: cert.id,
        name: cert.name,
        url: cert.url || undefined
      })) : []
    };
  } catch (error) {
    console.error('Error getting product by ID:', error);
    throw error;
  }
};

// Update a product
export const updateProduct = async (id: string, productData: ProductFormData): Promise<Product | null> => {
  try {
    // Check if product exists
    const { data: existingProduct, error: fetchError } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return null; // Product not found
      }
      throw fetchError;
    }

    if (!existingProduct) return null;

    // Process images, uploading any new ones
    const processedImages = await Promise.all(
      productData.images.map(async (image) => {
        if (image.file) {
          const fileName = `${generateId()}-${image.file.name.replace(/\s+/g, '-')}`;
          const { data, error } = await supabase.storage
            .from('product_files')
            .upload(fileName, image.file);

          if (error) throw error;

          const { data: urlData } = supabase.storage
            .from('product_files')
            .getPublicUrl(fileName);

          return {
            id: image.id,
            url: urlData.publicUrl
          };
        }
        return { id: image.id, url: image.url };
      })
    );

    // Process certificates
    const processedCertificates = await Promise.all(
      productData.certificates.map(async (cert) => {
        if (cert.file) {
          const fileName = `certificates/${generateId()}-${cert.file.name.replace(/\s+/g, '-')}`;
          const { data, error } = await supabase.storage
            .from('product_files')
            .upload(fileName, cert.file);

          if (error) throw error;

          const { data: urlData } = supabase.storage
            .from('product_files')
            .getPublicUrl(fileName);

          return {
            id: cert.id,
            name: cert.name,
            url: urlData.publicUrl
          };
        }
        return { id: cert.id, name: cert.name, url: cert.url };
      })
    );

    // Update product basic info
    const { data: product, error } = await supabase
      .from('products')
      .update({
        name: productData.name,
        description: productData.description,
        price: productData.price,
        price_on_request: productData.priceOnRequest,
        material: productData.material,
        weight: productData.weight,
        karat: productData.karat,
        category: productData.category,
        status: productData.status,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    if (!product) throw new Error("Failed to update product");

    // Delete existing images, gemstones, and certificates
    await Promise.all([
      supabase.from('product_images').delete().eq('product_id', id),
      supabase.from('product_gemstones').delete().eq('product_id', id),
      supabase.from('product_certificates').delete().eq('product_id', id)
    ]);

    // Insert new images
    if (processedImages.length > 0) {
      const { error: imagesError } = await supabase
        .from('product_images')
        .insert(
          processedImages.map(image => ({
            product_id: id,
            url: image.url
          }))
        );
      if (imagesError) throw imagesError;
    }

    // Insert new gemstones
    if (productData.gemstones.length > 0) {
      const { error: gemstonesError } = await supabase
        .from('product_gemstones')
        .insert(
          productData.gemstones.map(gemstone => ({
            product_id: id,
            name: gemstone.name,
            quantity: gemstone.quantity,
            weight: gemstone.weight,
            quality: gemstone.quality
          }))
        );
      if (gemstonesError) throw gemstonesError;
    }

    // Insert new certificates
    if (processedCertificates.length > 0) {
      const { error: certificatesError } = await supabase
        .from('product_certificates')
        .insert(
          processedCertificates.map(cert => ({
            product_id: id,
            name: cert.name,
            url: cert.url
          }))
        );
      if (certificatesError) throw certificatesError;
    }

    // Return the complete updated product
    return {
      ...productData,
      id,
      createdAt: new Date(product.created_at),
      updatedAt: new Date(product.updated_at),
      images: processedImages.map(img => ({ 
        id: img.id, 
        url: img.url 
      })),
      certificates: processedCertificates
    };
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
};

// Delete a product
export const deleteProduct = async (id: string): Promise<boolean> => {
  try {
    const { error } = await supabase.from('products').delete().eq('id', id);
    
    if (error) throw error;
    
    return true;
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
};

// Import data from IndexedDB to Supabase (optional migration function)
export const importFromLocalStorage = async (): Promise<void> => {
  // This function is no longer needed as we've migrated to Supabase
  // But we'll keep it as a placeholder to maintain compatibility
  return;
};
