
import { FC, useEffect, useState } from 'react';
import { Product } from '@/types/product';
import { getProducts, importFromLocalStorage } from '@/services/productService';
import ProductCard from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';

const ProductsList: FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Load products from database
    const loadProducts = async () => {
      try {
        // First attempt to import any existing localStorage data to IndexedDB
        await importFromLocalStorage();
        
        // Then fetch products from IndexedDB
        const fetchedProducts = await getProducts();
        setProducts(fetchedProducts);
      } catch (error) {
        console.error('Error loading products:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadProducts();
  }, []);

  if (loading) {
    return (
      <div className="py-12 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-gold border-r-transparent"></div>
        <p className="mt-4 text-gray-500">Loading products...</p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="py-12 text-center">
        <div className="mb-4">
          <div className="h-24 w-24 mx-auto rounded-full bg-muted flex items-center justify-center">
            <PlusCircle className="h-12 w-12 text-muted-foreground" />
          </div>
        </div>
        <h2 className="text-2xl font-serif mb-2">No products yet</h2>
        <p className="text-muted-foreground mb-6">
          Start by adding your first product to your catalog.
        </p>
        <Link to="/add-product">
          <Button className="bg-gold hover:bg-gold-dark text-white">
            Add Your First Product
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-serif">Your Products</h2>
        <Link to="/add-product">
          <Button className="bg-gold hover:bg-gold-dark text-white">
            <PlusCircle size={16} className="mr-2" />
            Add Product
          </Button>
        </Link>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default ProductsList;
