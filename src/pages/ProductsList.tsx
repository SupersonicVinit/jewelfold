
import { FC, useEffect, useState } from 'react';
import { Product } from '@/types/product';
import { getProducts, importFromLocalStorage } from '@/services/productService';
import ProductCard from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Filter, PlusCircle } from 'lucide-react';
import ProductFilters, { ProductFiltersType, FilterValue } from '@/components/ProductFilters';
import { useWorkspaceContext } from '@/context/WorkspaceProvider';

const ProductsList: FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<ProductFiltersType>({});
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const { currentWorkspace } = useWorkspaceContext();
  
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
    
    if (currentWorkspace) {
      loadProducts();
    }
  }, [currentWorkspace]);

  // Apply filters whenever products or filters change
  useEffect(() => {
    if (products.length === 0) {
      setFilteredProducts([]);
      return;
    }

    let result = [...products];

    // Apply category filter
    if (filters.category && filters.category !== "all-categories") {
      result = result.filter(product => product.category === filters.category);
    }

    // Apply material filter
    if (filters.material && filters.material !== "all-materials") {
      result = result.filter(product => product.material === filters.material);
    }

    // Apply karat filter
    if (filters.karat && filters.karat !== "all-karats") {
      result = result.filter(product => product.karat === filters.karat);
    }

    // Apply price range filter if implemented in the future
    if (filters.priceRange) {
      const [min, max] = filters.priceRange;
      if (min !== undefined) {
        result = result.filter(product => !product.priceOnRequest && (product.price || 0) >= min);
      }
      if (max !== undefined) {
        result = result.filter(product => !product.priceOnRequest && (product.price || 0) <= max);
      }
    }

    setFilteredProducts(result);
  }, [products, filters]);

  const handleFilterChange = (newFilters: ProductFiltersType) => {
    setFilters(newFilters);
  };

  const resetFilters = () => {
    setFilters({});
  };

  const toggleFilters = () => {
    setIsFilterOpen(!isFilterOpen);
  };

  // Count active filters for the badge
  const activeFilterCount = Object.values(filters)
    .filter(value => value !== undefined && value !== "all-categories" && value !== "all-materials" && value !== "all-karats").length;

  if (loading) {
    return (
      <div className="py-12 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-gold border-r-transparent"></div>
        <p className="mt-4 text-gray-500">Loading products...</p>
      </div>
    );
  }

  if (!currentWorkspace) {
    return (
      <div className="py-12 text-center">
        <div className="mb-4">
          <div className="h-24 w-24 mx-auto rounded-full bg-muted flex items-center justify-center">
            <PlusCircle className="h-12 w-12 text-muted-foreground" />
          </div>
        </div>
        <h2 className="text-2xl font-serif mb-2">No workspace selected</h2>
        <p className="text-muted-foreground mb-6">
          Please select or create a workspace to get started.
        </p>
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

  // Show "no results" message when filters are active but no products match
  const showNoResults = filteredProducts.length === 0 && activeFilterCount > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-serif">{currentWorkspace.name} Products</h2>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={toggleFilters}
            className="relative"
          >
            <Filter size={18} />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-gold text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </Button>
          <Link to="/add-product">
            <Button className="bg-gold hover:bg-gold-dark text-white">
              <PlusCircle size={16} className="mr-2" />
              Add Product
            </Button>
          </Link>
        </div>
      </div>
      
      {isFilterOpen && (
        <ProductFilters 
          filters={filters}
          onFilterChange={handleFilterChange}
          onResetFilters={resetFilters}
          activeFilterCount={activeFilterCount}
        />
      )}

      {showNoResults ? (
        <div className="text-center py-12 border rounded-lg">
          <p className="text-muted-foreground">No products match your filters</p>
          <Button 
            variant="outline" 
            className="mt-4" 
            onClick={resetFilters}
          >
            Clear Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {(activeFilterCount > 0 ? filteredProducts : products).map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductsList;
