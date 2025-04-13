
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { createCollection } from '@/services/collectionService';
import { CollectionFormData } from '@/types/collection';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import CollectionForm from '@/components/CollectionForm';
import { toast } from '@/hooks/use-toast';
import Layout from '@/components/Layout';

const NewCollection: React.FC = () => {
  const navigate = useNavigate();
  
  const createMutation = useMutation({
    mutationFn: createCollection,
    onSuccess: () => {
      toast({
        title: 'Collection created',
        description: 'Your new collection has been created successfully.'
      });
      navigate('/collections');
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to create collection. Please try again.',
        variant: 'destructive'
      });
      console.error('Error creating collection:', error);
    }
  });

  const handleSubmit = (data: CollectionFormData) => {
    createMutation.mutate(data);
  };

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
        <h1 className="text-2xl font-semibold">Create New Collection</h1>
      </div>
      
      <div className="max-w-2xl">
        <CollectionForm 
          onSubmit={handleSubmit} 
          isSubmitting={createMutation.isPending} 
        />
      </div>
    </Layout>
  );
};

export default NewCollection;
