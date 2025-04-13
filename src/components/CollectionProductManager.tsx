
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  getAllProducts,
  getProductById 
} from '@/services/productService';
import { 
  addProductToCollection, 
  removeProductFromCollection 
} from '@/services/collectionService';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, Trash, Check } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface CollectionProductManagerProps {
  collectionId: string;
  currentProductIds: string[];
  onProductsChange: () => void;
}

const CollectionProductManager: React.FC<CollectionProductManagerProps> = ({
  collectionId,
  currentProductIds,
  onProductsChange
}) => {
  const { toast } = useToast();
  const [isAddingProduct, setIsAddingProduct] = useState<{ [key: string]: boolean }>({});
  const [isRemovingProduct, setIsRemovingProduct] = useState<{ [key: string]: boolean }>({});

  // Get all available products
  const { data: allProducts, isLoading: productsLoading } = useQuery({
    queryKey: ['products'],
    queryFn: getAllProducts
  });

  // Get current product details for those in the collection
  const { data: currentProducts, isLoading: currentProductsLoading } = useQuery({
    queryKey: ['products-in-collection', collectionId, currentProductIds],
    queryFn: async () => {
      if (!currentProductIds.length) return [];
      
      const productPromises = currentProductIds.map(id => getProductById(id));
      const products = await Promise.all(productPromises);
      return products.filter(Boolean); // Remove any null results
    },
    enabled: currentProductIds.length > 0
  });

  const handleAddProduct = async (productId: string) => {
    setIsAddingProduct(prev => ({ ...prev, [productId]: true }));
    
    try {
      await addProductToCollection(collectionId, productId);
      toast({
        title: 'Product added',
        description: 'The product was successfully added to the collection.'
      });
      onProductsChange();
    } catch (error) {
      console.error('Error adding product to collection:', error);
      toast({
        title: 'Failed to add product',
        description: 'There was an error adding the product to the collection.',
        variant: 'destructive'
      });
    } finally {
      setIsAddingProduct(prev => ({ ...prev, [productId]: false }));
    }
  };

  const handleRemoveProduct = async (productId: string) => {
    setIsRemovingProduct(prev => ({ ...prev, [productId]: true }));
    
    try {
      await removeProductFromCollection(collectionId, productId);
      toast({
        title: 'Product removed',
        description: 'The product was successfully removed from the collection.'
      });
      onProductsChange();
    } catch (error) {
      console.error('Error removing product from collection:', error);
      toast({
        title: 'Failed to remove product',
        description: 'There was an error removing the product from the collection.',
        variant: 'destructive'
      });
    } finally {
      setIsRemovingProduct(prev => ({ ...prev, [productId]: false }));
    }
  };

  // Filter out products that are already in the collection
  const availableProducts = allProducts?.filter(
    product => !currentProductIds.includes(product.id)
  ) || [];

  return (
    <div className="space-y-8">
      {/* Current Products Section */}
      <Card>
        <CardHeader>
          <CardTitle>Products in this Collection</CardTitle>
        </CardHeader>
        <CardContent>
          {currentProductsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : currentProducts && currentProducts.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>
                      {product.price_on_request 
                        ? 'Price on Request' 
                        : product.price ? `$${product.price.toFixed(2)}` : '-'}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                        onClick={() => handleRemoveProduct(product.id)}
                        disabled={isRemovingProduct[product.id]}
                      >
                        {isRemovingProduct[product.id] ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash className="h-4 w-4" />
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 border rounded-lg bg-muted/30">
              <p className="text-muted-foreground">
                No products in this collection yet. Add products from below.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Available Products Section */}
      <Card>
        <CardHeader>
          <CardTitle>Available Products</CardTitle>
        </CardHeader>
        <CardContent>
          {productsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : availableProducts.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {availableProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>
                      {product.price_on_request 
                        ? 'Price on Request' 
                        : product.price ? `$${product.price.toFixed(2)}` : '-'}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-primary hover:bg-primary hover:text-primary-foreground"
                        onClick={() => handleAddProduct(product.id)}
                        disabled={isAddingProduct[product.id]}
                      >
                        {isAddingProduct[product.id] ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Plus className="h-4 w-4" />
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 border rounded-lg bg-muted/30">
              <p className="text-muted-foreground">
                All available products have been added to this collection.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CollectionProductManager;
