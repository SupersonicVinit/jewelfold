import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getProducts } from '@/services/productService';
import { SHARED_WORKSPACE_ID } from "@/constants/sharedWorkspaceId";
import { Product } from '@/types/product';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Eye } from 'lucide-react';
import { SharedPortalAccessGate } from "@/components/shared/SharedPortalAccessGate";
import WatermarkOverlay from '@/components/WatermarkOverlay';
import { usePrintScreenDetection } from '@/hooks/usePrintScreenDetection';

const SharedProducts: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem('currentWorkspaceId') !== SHARED_WORKSPACE_ID) {
      localStorage.setItem('currentWorkspaceId', SHARED_WORKSPACE_ID);
    }
  }, []);

  usePrintScreenDetection({ blurPage: true });

  const { data: products, isLoading } = useQuery({
    queryKey: ['shared-products', SHARED_WORKSPACE_ID],
    queryFn: () => getProducts(SHARED_WORKSPACE_ID)
  });

  // Format price helper function
  const formatPrice = (price?: number) => {
    if (price === undefined) return '';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  // Safely capitalize the first letter of a string
  const capitalize = (str?: string): string => {
    if (!str) return 'N/A';
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto py-8 px-4 md:px-6">
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <span className="ml-2">Loading products...</span>
        </div>
      </div>
    );
  }

  // Filter to only show active products
  const activeProducts = products?.filter(product => product.status === 'active') || [];

  return (
    <SharedPortalAccessGate>
      <div className="relative">
        <WatermarkOverlay />
        <div className="max-w-6xl mx-auto py-8 px-4 md:px-6">
          <div className="mb-8">
            <h1 className="text-3xl font-serif mb-4">Products</h1>
            <p className="text-muted-foreground">
              Browse our exclusive collection of fine jewelry
            </p>
          </div>
          
          {activeProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {activeProducts.map((product) => (
                <Card key={product.id} className="overflow-hidden hover:shadow-md transition-shadow">
                  <div className="aspect-square relative overflow-hidden">
                    {product.images.length > 0 ? (
                      <img 
                        src={product.images[0].url} 
                        alt={product.name} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center">
                        No image
                      </div>
                    )}
                  </div>
                  
                  <CardContent className="p-4">
                    <h3 className="font-semibold line-clamp-1 mb-1">{product.name}</h3>
                    
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      {product.material && (
                        <Badge variant="outline">
                          {capitalize(product.material)}
                        </Badge>
                      )}
                      {product.karat && (
                        <Badge variant="outline">{product.karat}</Badge>
                      )}
                    </div>
                    
                    <div className="flex justify-between items-center mt-4">
                      <div className="font-medium text-gold">
                        {product.priceOnRequest 
                          ? 'Price on Request' 
                          : formatPrice(product.price)
                        }
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="gap-1"
                        onClick={() => navigate(`/shared/product/${product.id}`)}
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border rounded-lg">
              <p className="text-muted-foreground">
                No active products available at the moment.
              </p>
            </div>
          )}
        </div>
      </div>
    </SharedPortalAccessGate>
  );
};

export default SharedProducts;
