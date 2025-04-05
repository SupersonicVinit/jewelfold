
import { Product, ProductFormData } from "@/types/product";
import { generateId } from "@/utils/fileUtils";

// In a real app, this would interact with an API
// For this demo, we'll use localStorage

const STORAGE_KEY = 'gem_vault_products';

export const saveProduct = (productData: ProductFormData): Product => {
  // Get existing products
  const existingProducts = getProducts();
  
  // Create a new product with ID and timestamps
  const newProduct: Product = {
    ...productData,
    id: generateId(),
    createdAt: new Date(),
    updatedAt: new Date()
  };
  
  // Add to array and save
  existingProducts.push(newProduct);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existingProducts));
  
  return newProduct;
};

export const getProducts = (): Product[] => {
  const productsJson = localStorage.getItem(STORAGE_KEY);
  if (!productsJson) return [];
  
  try {
    const products = JSON.parse(productsJson) as Product[];
    
    // Convert string dates to Date objects
    return products.map(product => ({
      ...product,
      createdAt: new Date(product.createdAt),
      updatedAt: new Date(product.updatedAt)
    }));
  } catch (error) {
    console.error('Error parsing products:', error);
    return [];
  }
};

export const getProductById = (id: string): Product | undefined => {
  const products = getProducts();
  return products.find(p => p.id === id);
};

export const updateProduct = (id: string, productData: ProductFormData): Product | null => {
  const products = getProducts();
  const index = products.findIndex(p => p.id === id);
  
  if (index === -1) return null;
  
  const updatedProduct: Product = {
    ...products[index],
    ...productData,
    updatedAt: new Date()
  };
  
  products[index] = updatedProduct;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  
  return updatedProduct;
};

export const deleteProduct = (id: string): boolean => {
  const products = getProducts();
  const updatedProducts = products.filter(p => p.id !== id);
  
  if (updatedProducts.length === products.length) {
    return false; // No product was deleted
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProducts));
  return true;
};
