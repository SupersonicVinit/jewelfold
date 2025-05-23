import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getCollectionById, getProductsInCollection } from '@/services/collectionService';
import { getProductById } from '@/services/productService';
import { SHARED_WORKSPACE_ID } from "@/constants/sharedWorkspaceId";
import { Product } from '@/types/product';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Eye, Loader2, ArrowLeft, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { SharedPortalAccessGate } from "@/components/shared/SharedPortalAccessGate";
import WatermarkOverlay from '@/components/WatermarkOverlay';
import { usePrintScreenDetection } from '@/hooks/usePrintScreenDetection';

// Helper: Validate UUID format (simple check)
const isValidUUID = (str?: string) =>
  !!str && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

const SharedCollection: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem('currentWorkspaceId') !== SHARED_WORKSPACE_ID) {
      localStorage.setItem('currentWorkspaceId', SHARED_WORKSPACE_ID);
    }
  }, []);

  // If ID is missing or invalid, short-circuit the page and show error UI
  if (!isValidUUID(id)) {
    return (
      <div className="max-w-6xl mx-auto py-8 px-4 md:px-6">
        <div className="text-center py-10">
          <h2 className="text-2xl font-bold text-destructive mb-4">Invalid Collection Link</h2>
          <p className="text-muted-foreground mb-6">
            The link you used is invalid or broken. Please check and try again.
          </p>
          <Button onClick={() => navigate('/shared')}>
            Browse Other Collections
          </Button>
        </div>
      </div>
    );
  }

  // Fetch collection details
  const { data: collection, isLoading: collectionLoading, error: collectionError } = useQuery({
    queryKey: ['shared-collection', id],
    queryFn: async () => {
      if (!id) return null;
      try {
        const result = await getCollectionById(id);
        console.log(
          "[SharedCollection] getCollectionById result for id:", id,
          "shared_workspace:", SHARED_WORKSPACE_ID,
          result
        );
        return result;
      } catch (err) {
        console.error("[SharedCollection] Error in getCollectionById", err);
        throw err;
      }
    },
    enabled: !!id && isValidUUID(id),
  });

  // Fetch product IDs in this collection
  const { data: productIds, isLoading: productIdsLoading } = useQuery({
    queryKey: ['shared-collection-products', id],
    queryFn: () => (id ? getProductsInCollection(id) : []),
    enabled: !!id && isValidUUID(id)
  });

  // Fetch product details for each product ID
  const { data: products, isLoading: productsLoading } = useQuery({
    queryKey: ['shared-collection-product-details', productIds],
    queryFn: async () => {
      if (!productIds?.length) return [];
      const productPromises = productIds.map(productId => getProductById(productId));
      const fetchedProducts = await Promise.all(productPromises);
      // Filter out undefined products and inactive products
      return fetchedProducts.filter((product): product is Product => 
        Boolean(product) && product.status === 'active'
      );
    },
    enabled: !!productIds?.length
  });

  const isLoading = collectionLoading || productIdsLoading || productsLoading;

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
          <span className="ml-2">Loading collection...</span>
        </div>
      </div>
    );
  }

  if (collectionError || !collection) {
    // Specific logging for debugging!
    console.error("[SharedCollection] Collection fetch failed.", {
      id,
      collection,
      error: collectionError,
      workspaceId: SHARED_WORKSPACE_ID,
    });

    let secondaryMessage = null;
    if (collectionError) {
      secondaryMessage = (
        <div className="my-3 flex items-center justify-center text-destructive gap-2">
          <AlertCircle className="w-5 h-5" />
          <span>An error occurred loading the collection, please try again.</span>
        </div>
      );
    } else if (!collection) {
      secondaryMessage = (
        <div className="my-3 flex flex-col items-center space-y-2">
          <AlertCircle className="text-muted-foreground w-6 h-6" />
          <span>
            We couldn't locate this collection.<br />
            <span className="text-xs text-muted-foreground break-all">
              ID: {id}
            </span>
            <br/>
            It may not exist, be in the wrong workspace, or a permission issue.<br />
            <span className="text-xs">
              Please check if the collection is associated with the shared workspace.<br />
              (If this problem persists, contact support.)
            </span>
          </span>
        </div>
      );
    }

    return (
      <div className="max-w-6xl mx-auto py-8 px-4 md:px-6">
        <div className="text-center py-10">
          <h2 className="text-2xl font-bold text-destructive mb-4">Collection Not Found</h2>
          <p className="text-muted-foreground mb-6">
            The collection you're looking for doesn't exist or is no longer available.
          </p>
          {secondaryMessage}
          <Button onClick={() => navigate('/shared')}>
            Browse Other Collections
          </Button>
        </div>
      </div>
    );
  }

  // Add screenshot detection (desktop only)
  usePrintScreenDetection({ blurPage: true });

  return (
    <SharedPortalAccessGate>
      <div className="relative">
        <WatermarkOverlay />
        <div className="max-w-6xl mx-auto py-8 px-4 md:px-6">
          {/* Navigation Button */}
          <div className="mb-6">
            <Button
              variant="ghost"
              className="gap-2"
              onClick={() => navigate('/shared')}
            >
              <ArrowLeft size={16} />
              Back to Shared Portal
            </Button>
          </div>
          
          <div className="mb-8">
            <h1 className="text-3xl font-serif mb-2">{collection.name}</h1>
            
            {collection.description && (
              <p className="text-muted-foreground mb-4">{collection.description}</p>
            )}
            
            {collection.cover_image_url && (
              <div className="w-full rounded-lg overflow-hidden h-60 mb-6">
                <img 
                  src={collection.cover_image_url} 
                  alt={collection.name} 
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
          
          {products && products.length > 0 ? (
            <div>
              <h2 className="text-2xl font-serif mb-6">Products in this Collection</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {products.map((product) => (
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
            </div>
          ) : (
            <div className="text-center py-12 border rounded-lg">
              <p className="text-muted-foreground">
                There are no active products in this collection.
              </p>
            </div>
          )}
        </div>
      </div>
    </SharedPortalAccessGate>
  );
};

export default SharedCollection;
