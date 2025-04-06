
import { Product, ProductFormData } from "@/types/product";
import { generateId } from "@/utils/fileUtils";

// Database configuration
const DB_NAME = 'gem_vault_db';
const DB_VERSION = 1;
const STORE_NAME = 'products';

// Initialize the database
const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = (event) => {
      console.error('IndexedDB error:', event);
      reject('Error opening database');
    };
    
    request.onsuccess = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      resolve(db);
    };
    
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      
      // Create object store if it doesn't exist
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
    };
  });
};

// Save a product to the database
export const saveProduct = async (productData: ProductFormData): Promise<Product> => {
  const db = await initDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    
    // Create a new product with ID and timestamps
    const newProduct: Product = {
      ...productData,
      id: generateId(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const request = store.add(newProduct);
    
    request.onsuccess = () => {
      resolve(newProduct);
    };
    
    request.onerror = (event) => {
      console.error('Error saving product:', event);
      reject('Failed to save product');
    };
    
    transaction.oncomplete = () => {
      db.close();
    };
  });
};

// Get all products from the database
export const getProducts = async (): Promise<Product[]> => {
  const db = await initDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();
    
    request.onsuccess = () => {
      const products = request.result as Product[];
      
      // Convert string dates to Date objects if needed
      const formattedProducts = products.map(product => ({
        ...product,
        createdAt: new Date(product.createdAt),
        updatedAt: new Date(product.updatedAt)
      }));
      
      resolve(formattedProducts);
    };
    
    request.onerror = (event) => {
      console.error('Error getting products:', event);
      reject('Failed to get products');
    };
    
    transaction.oncomplete = () => {
      db.close();
    };
  });
};

// Get a product by ID
export const getProductById = async (id: string): Promise<Product | undefined> => {
  const db = await initDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(id);
    
    request.onsuccess = () => {
      const product = request.result as Product | undefined;
      
      if (product) {
        // Convert string dates to Date objects if needed
        const formattedProduct = {
          ...product,
          createdAt: new Date(product.createdAt),
          updatedAt: new Date(product.updatedAt)
        };
        
        resolve(formattedProduct);
      } else {
        resolve(undefined);
      }
    };
    
    request.onerror = (event) => {
      console.error('Error getting product by ID:', event);
      reject('Failed to get product');
    };
    
    transaction.oncomplete = () => {
      db.close();
    };
  });
};

// Update a product
export const updateProduct = async (id: string, productData: ProductFormData): Promise<Product | null> => {
  const db = await initDB();
  
  return new Promise(async (resolve, reject) => {
    // First check if the product exists
    try {
      const existingProduct = await getProductById(id);
      
      if (!existingProduct) {
        resolve(null);
        return;
      }
      
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      
      // Update the product with new data
      const updatedProduct: Product = {
        ...existingProduct,
        ...productData,
        id, // Ensure the ID doesn't change
        updatedAt: new Date()
      };
      
      const request = store.put(updatedProduct);
      
      request.onsuccess = () => {
        resolve(updatedProduct);
      };
      
      request.onerror = (event) => {
        console.error('Error updating product:', event);
        reject('Failed to update product');
      };
      
      transaction.oncomplete = () => {
        db.close();
      };
    } catch (error) {
      reject(error);
    }
  });
};

// Delete a product
export const deleteProduct = async (id: string): Promise<boolean> => {
  const db = await initDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);
    
    request.onsuccess = () => {
      resolve(true);
    };
    
    request.onerror = (event) => {
      console.error('Error deleting product:', event);
      reject('Failed to delete product');
    };
    
    transaction.oncomplete = () => {
      db.close();
    };
  });
};

// Optional: Import existing data from localStorage to the database
export const importFromLocalStorage = async (): Promise<void> => {
  const STORAGE_KEY = 'gem_vault_products';
  const productsJson = localStorage.getItem(STORAGE_KEY);
  
  if (!productsJson) return;
  
  try {
    const products = JSON.parse(productsJson) as Product[];
    const db = await initDB();
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    
    // Add each product to the database
    for (const product of products) {
      store.add({
        ...product,
        createdAt: new Date(product.createdAt),
        updatedAt: new Date(product.updatedAt)
      });
    }
    
    transaction.oncomplete = () => {
      // Optionally clear localStorage after successful import
      // localStorage.removeItem(STORAGE_KEY);
      db.close();
    };
  } catch (error) {
    console.error('Error importing from localStorage:', error);
  }
};
