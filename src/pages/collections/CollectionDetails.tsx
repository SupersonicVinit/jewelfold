
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getCollectionById, getProductsInCollection } from '@/services/collectionService';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Edit, Loader2 } from 'lucide-react';
import Layout from '@/components/Layout';
import CollectionProductManager from '@/components/CollectionProductManager';

const CollectionDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const { data: collection, isLoading: collectionLoading, error: collectionError } = useQuery({
    queryKey: ['collection', id],
    queryFn: () => (id ? getCollectionById(id) : null),
    enabled: !!id
  });

  const { data: productIds, isLoading: productsLoading, refetch: refetchProducts } = useQuery({
    queryKey: ['collection-products', id],
    queryFn: () => (id ? getProductsInCollection(id) : []),
    enabled: !!id
  });

  const handleProductsChange = () => {
    refetchProducts();
    queryClient.invalidateQueries({ queryKey: ['products'] });
  };

  if (collectionLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  if (collectionError || !collection) {
    return (
      <Layout>
        <div className="text-center py-10">
          <h2 className="text-2xl font-bold text-destructive mb-4">Collection Not Found</h2>
          <p className="text-muted-foreground mb-6">
            The collection you're looking for doesn't exist or you don't have permission to view it.
          </p>
          <Button onClick={() => navigate('/collections')}>
            Return to Collections
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <Button 
          variant="ghost" 
          className="gap-1 pl-0 mb-4" 
          onClick={() => navigate('/collections')}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Collections
        </Button>
        
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-semibold">{collection.name}</h1>
          <Button 
            variant="outline" 
            onClick={() => navigate(`/collections/${id}/edit`)}
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit Collection
          </Button>
        </div>
      </div>
      
      <div className="space-y-6">
        {collection.cover_image_url && (
          <div className="w-full h-60 overflow-hidden rounded-lg">
            <img 
              src={collection.cover_image_url} 
              alt={collection.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        
        {collection.description && (
          <div className="prose max-w-none">
            <p>{collection.description}</p>
          </div>
        )}
        
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">Products in this Collection</h2>
          
          {id && (
            <CollectionProductManager
              collectionId={id}
              currentProductIds={productIds || []}
              onProductsChange={handleProductsChange}
            />
          )}
        </div>
      </div>
    </Layout>
  );
};

export default CollectionDetails;
