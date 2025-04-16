
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getAllCollections } from '@/services/collectionService';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowRight } from 'lucide-react';

const SharedCollections: React.FC = () => {
  const navigate = useNavigate();

  const { data: collections, isLoading } = useQuery({
    queryKey: ['shared-collections'],
    queryFn: getAllCollections
  });

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto py-8 px-4 md:px-6">
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <span className="ml-2">Loading collections...</span>
        </div>
      </div>
    );
  }

  const activeCollections = collections?.filter(collection => {
    // Add any filter criteria for collections here if needed
    return true; // Show all collections by default
  }) || [];

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 md:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-serif mb-4">Collections</h1>
        <p className="text-muted-foreground">
          Browse our exclusive collections of fine jewelry
        </p>
      </div>

      {activeCollections.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {activeCollections.map((collection) => (
            <Card 
              key={collection.id}
              className="overflow-hidden cursor-pointer transition-all hover:shadow-md"
              onClick={() => navigate(`/shared/collection/${collection.id}`)}
            >
              <div className="relative h-48">
                {collection.cover_image_url ? (
                  <img 
                    src={collection.cover_image_url} 
                    alt={collection.name} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-muted flex items-center justify-center">
                    <span className="text-muted-foreground">No Cover Image</span>
                  </div>
                )}
              </div>
              <CardContent className="p-4">
                <h3 className="font-medium mb-1">{collection.name}</h3>
                {collection.description && (
                  <p className="text-muted-foreground text-sm line-clamp-2">
                    {collection.description}
                  </p>
                )}
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-1 mt-4"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/shared/collection/${collection.id}`);
                  }}
                >
                  View Collection
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 border rounded-lg">
          <p className="text-muted-foreground">No collections available</p>
        </div>
      )}
    </div>
  );
};

export default SharedCollections;
