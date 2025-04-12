
import { FC, useState } from 'react';
import { Product } from '@/types/product';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Share, Copy, Mail } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';

interface ProductCardProps {
  product: Product;
}

const ProductCard: FC<ProductCardProps> = ({ product }) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const imageUrl = product.images.length > 0 
    ? product.images[0].url 
    : '/placeholder.svg';

  const formatPrice = (price?: number) => {
    if (price === undefined) return '';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  // Helper function to safely capitalize the first letter of a string
  const capitalize = (str?: string): string => {
    if (!str) return 'N/A';
    return str.charAt(0).toUpperCase() + str.slice(1);
  };
  
  // Generate share link and details
  const productLink = `${window.location.origin}/shared/product/${product.id}`;
  const productName = product.name;
  const shareMessage = `Check out this ${capitalize(product.category)}: ${productName}`;
  
  // Share handlers
  const copyToClipboard = () => {
    if (product.status !== 'active') {
      toast.error("Product is inactive, only active status products can be shared");
      return;
    }
    
    navigator.clipboard.writeText(productLink).then(() => {
      toast.success('Link copied to clipboard!');
    }).catch(() => {
      toast.error('Failed to copy link');
    });
  };
  
  const shareByEmail = () => {
    if (product.status !== 'active') {
      toast.error("Product is inactive, only active status products can be shared");
      return;
    }
    
    const subject = encodeURIComponent(shareMessage);
    const body = encodeURIComponent(`${shareMessage}\n\n${productLink}`);
    window.open(`mailto:?subject=${subject}&body=${body}`);
  };
  
  const shareByWhatsApp = () => {
    if (product.status !== 'active') {
      toast.error("Product is inactive, only active status products can be shared");
      return;
    }
    
    const text = encodeURIComponent(`${shareMessage}\n\n${productLink}`);
    window.open(`https://wa.me/?text=${text}`);
  };
  
  // Prevent share button click from navigating to product detail
  const handleShareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Check if product is inactive before showing share options
    if (product.status !== 'active') {
      toast.error("Product is inactive, only active status products can be shared");
    }
  };

  return (
    <Link to={`/product/${product.id}`}>
      <Card className="overflow-hidden h-full hover:shadow-md transition-shadow relative group">
        <div className="aspect-square relative overflow-hidden">
          <img 
            src={imageUrl} 
            alt={product.name} 
            className="w-full h-full object-cover"
          />
          {product.status === 'inactive' && (
            <div className="absolute inset-0 bg-gray-900/50 flex items-center justify-center">
              <Badge variant="secondary" className="bg-gray-700 text-white">Inactive</Badge>
            </div>
          )}
          
          {/* Share Button */}
          <div 
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={handleShareClick}
          >
            <Popover>
              <PopoverTrigger asChild>
                <Button 
                  size="icon" 
                  variant="secondary" 
                  className="rounded-full h-8 w-8 bg-white/80 hover:bg-white"
                >
                  <Share className="h-4 w-4 text-gray-700" />
                </Button>
              </PopoverTrigger>
              {product.status === 'active' && (
                <PopoverContent className="w-auto p-2" align="end" side="left">
                  <div className="flex flex-col gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex gap-2 justify-start"
                      onClick={copyToClipboard}
                    >
                      <Copy className="h-4 w-4" />
                      Copy Link
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex gap-2 justify-start"
                      onClick={shareByEmail}
                    >
                      <Mail className="h-4 w-4" />
                      Email
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex gap-2 justify-start"
                      onClick={shareByWhatsApp}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-share">
                        <circle cx="18" cy="5" r="3" />
                        <circle cx="6" cy="12" r="3" />
                        <circle cx="18" cy="19" r="3" />
                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                      </svg>
                      WhatsApp
                    </Button>
                  </div>
                </PopoverContent>
              )}
            </Popover>
          </div>
        </div>
        <CardContent className="pt-3">
          <h3 className="font-semibold truncate text-navy-dark">{product.name}</h3>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <Badge variant="outline" className="text-xs">
              {capitalize(product.material)}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {product.karat}
            </Badge>
            <Badge variant="outline" className="text-xs bg-gray-50">
              {capitalize(product.category)}
            </Badge>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Weight: {product.weight}
          </p>
        </CardContent>
        <CardFooter className="pt-0 pb-3 font-semibold text-gold">
          {product.priceOnRequest ? 'Price on Request' : formatPrice(product.price)}
        </CardFooter>
      </Card>
    </Link>
  );
};

export default ProductCard;
