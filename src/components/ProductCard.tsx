
import { FC } from 'react';
import { Product } from '@/types/product';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';

interface ProductCardProps {
  product: Product;
}

const ProductCard: FC<ProductCardProps> = ({ product }) => {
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

  return (
    <Link to={`/product/${product.id}`}>
      <Card className="overflow-hidden h-full hover:shadow-md transition-shadow">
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
        </div>
        <CardContent className="pt-3">
          <h3 className="font-semibold truncate text-navy-dark">{product.name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className="text-xs">
              {product.material.charAt(0).toUpperCase() + product.material.slice(1)}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {product.karat}
            </Badge>
          </div>
        </CardContent>
        <CardFooter className="pt-0 pb-3 font-semibold text-gold">
          {product.priceOnRequest ? 'Price on Request' : formatPrice(product.price)}
        </CardFooter>
      </Card>
    </Link>
  );
};

export default ProductCard;
