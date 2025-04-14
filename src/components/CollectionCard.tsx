
import React from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Collection } from '@/types/collection';
import { Link, useNavigate } from 'react-router-dom';
import { FolderOpen, Edit, Trash } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CollectionCardProps {
  collection: Collection;
  onDelete: (id: string) => void;
}

const CollectionCard: React.FC<CollectionCardProps> = ({ collection, onDelete }) => {
  const { id, name, description, cover_image_url } = collection;
  const navigate = useNavigate();
  
  const handleCardClick = (e: React.MouseEvent) => {
    // Prevent navigation if clicking on the footer buttons
    if (!(e.target as HTMLElement).closest('.card-footer-actions')) {
      navigate(`/collections/${id}`);
    }
  };
  
  return (
    <Card 
      className="overflow-hidden cursor-pointer transition-all hover:shadow-md" 
      onClick={handleCardClick}
    >
      <div className="relative h-48">
        {cover_image_url ? (
          <img 
            src={cover_image_url} 
            alt={name} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-muted flex items-center justify-center">
            <FolderOpen size={48} className="text-muted-foreground" />
          </div>
        )}
      </div>
      <CardContent className="pt-4">
        <h3 className="text-lg font-medium">{name}</h3>
        {description && (
          <p className="text-muted-foreground text-sm mt-1 line-clamp-2">{description}</p>
        )}
      </CardContent>
      <CardFooter className="flex justify-between gap-2 card-footer-actions">
        <Button variant="outline" asChild className="flex-1">
          <Link to={`/collections/${id}`}>
            View
          </Link>
        </Button>
        <Button variant="outline" size="icon" asChild>
          <Link to={`/collections/${id}/edit`}>
            <Edit className="h-4 w-4" />
          </Link>
        </Button>
        <Button 
          variant="outline" 
          size="icon" 
          className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(id);
          }}
        >
          <Trash className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
};

export default CollectionCard;
