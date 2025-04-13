
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getCollectionById, updateCollection } from '@/services/collectionService';
import { CollectionFormData } from '@/types/collection';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import CollectionForm from '@/components/CollectionForm';
import { toast } from '@/hooks/use-toast';
import Layout from '@/components/Layout';

const EditCollection: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const { data: collection, isLoading, error } = useQuery({
    queryKey: ['collection', id],
    queryFn: () => (id ? getCollectionById(id) : null),
    enabled: !!id
  });

  const updateMutation = useMutation({
    mutationFn: (data: CollectionFormData) => (id ? updateCollection(id, data) : Promise.reject('No collection ID')),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      queryClient.invalidateQueries({ queryKey: ['collection', id] });
      toast({
        title: 'Collection updated',
        description: 'Your collection has been updated successfully.'
      });
      navigate(`/collections/${id}`);
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to update collection. Please try again.',
        variant: 'destructive'
      });
      console.error('Error updating collection:', error);
    }
  });

  const handleSubmit = (data: CollectionFormData) => {
    updateMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  if (error || !collection) {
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

  const initialData: CollectionFormData = {
    name: collection.name,
    description: collection.description || undefined,
  };

  return (
    <Layout>
      <div className="mb-6">
        <Button 
          variant="ghost" 
          className="gap-1 pl-0 mb-4" 
          onClick={() => navigate(`/collections/${id}`)}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Collection
        </Button>
        <h1 className="text-2xl font-semibold">Edit Collection</h1>
      </div>
      
      <div className="max-w-2xl">
        <CollectionForm 
          initialData={initialData}
          onSubmit={handleSubmit} 
          isSubmitting={updateMutation.isPending} 
        />
      </div>
    </Layout>
  );
};

export default EditCollection;
