import React, { useState } from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Collection } from '@/types/collection';
import { Link, useNavigate } from 'react-router-dom';
import { FolderOpen, Edit, Trash, Share2, Copy, Check, Mail, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toast } from 'sonner';

interface CollectionCardProps {
  collection: Collection;
  onDelete: (id: string) => void;
}

const CollectionCard: React.FC<CollectionCardProps> = ({ collection, onDelete }) => {
  const { id, name, description, cover_image_url } = collection;
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  
  const handleCardClick = (e: React.MouseEvent) => {
    // Prevent navigation if clicking on the footer buttons
    if (!(e.target as HTMLElement).closest('.card-footer-actions')) {
      navigate(`/collections/${id}`);
    }
  };

  const getShareableLink = () => {
    return `${window.location.origin}/shared/collection/${id}`;
  };

  const handleCopyLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    const link = getShareableLink();
    navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success('Link copied to clipboard');
    
    setTimeout(() => {
      setCopied(false);
    }, 3000);
  };

  const handleShareWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    const link = getShareableLink();
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`Check out this collection: ${name} ${link}`)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleShareEmail = (e: React.MouseEvent) => {
    e.stopPropagation();
    const link = getShareableLink();
    const subject = encodeURIComponent(`Collection Shared: ${name}`);
    const body = encodeURIComponent(`Check out this collection: ${name}\n\n${link}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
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
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="flex-1" onClick={(e) => e.stopPropagation()}>
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64" onClick={(e) => e.stopPropagation()}>
            <div className="space-y-2">
              <h4 className="font-medium">Share Collection</h4>
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start" onClick={handleCopyLink}>
                  {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                  Copy Link
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={handleShareWhatsApp}>
                  <Send className="h-4 w-4 mr-2" />
                  Share via WhatsApp
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={handleShareEmail}>
                  <Mail className="h-4 w-4 mr-2" />
                  Share via Email
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
        <Button variant="outline" size="icon" asChild>
          <Link to={`/collections/${id}/edit`} onClick={(e) => e.stopPropagation()}>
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
