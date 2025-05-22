import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getProducts, getProductById } from '@/services/productService';
import { addProductToCollection, removeProductFromCollection } from '@/services/collectionService';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, Trash, Check, LayoutGrid, LayoutList, PackagePlus, Ban } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { Product } from '@/types/product';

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
  
  const [isAddingProduct, setIsAddingProduct] = useState<{
    [key: string]: boolean;
  }>({});
  
  const [isRemovingProduct, setIsRemovingProduct] = useState<{
    [key: string]: boolean;
  }>({});
  
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [isAddProductSheetOpen, setIsAddProductSheetOpen] = useState(false);

  // Get all available products
  const {
    data: allProducts,
    isLoading: productsLoading
  } = useQuery({
    queryKey: ['products', localStorage.getItem('currentWorkspaceId')],
    queryFn: ({ queryKey }) => getProducts(queryKey[1]),
  });

  // Get current product details for those in the collection
  const {
    data: currentProducts,
    isLoading: currentProductsLoading
  } = useQuery({
    queryKey: ['products-in-collection', collectionId, currentProductIds],
    queryFn: async () => {
      if (!currentProductIds.length) return [];
      const productPromises = currentProductIds.map(id => getProductById(id));
      const products = await Promise.all(productPromises);
      return products.filter((product): product is Product => Boolean(product)); // Remove any null results with type guard
    },
    enabled: currentProductIds.length > 0
  });

  const handleAddProduct = async (productId: string) => {
    setIsAddingProduct(prev => ({
      ...prev,
      [productId]: true
    }));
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
      setIsAddingProduct(prev => ({
        ...prev,
        [productId]: false
      }));
    }
  };

  const handleRemoveProduct = async (productId: string) => {
    setIsRemovingProduct(prev => ({
      ...prev,
      [productId]: true
    }));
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
      setIsRemovingProduct(prev => ({
        ...prev,
        [productId]: false
      }));
    }
  };

  // Filter out products that are already in the collection
  const availableProducts = allProducts?.filter(product => !currentProductIds.includes(product.id)) || [];

  // Helper function to format currency
  const formatPrice = (price?: number) => {
    if (price === undefined) return '';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  // Helper function to safely capitalize the first letter of a string
  const capitalize = (str?: string): string => {
    if (!str) return 'N/A';
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  // Product card component for grid view
  const ProductCard = ({
    product,
    isInCollection = false
  }) => {
    const imageUrl = product.images && product.images.length > 0 ? product.images[0].url : '/placeholder.svg';
    const isInactive = product.status === 'inactive';

    return (
      <Card className="overflow-hidden h-full hover:shadow-md transition-shadow">
        <div className="aspect-square relative overflow-hidden">
          <img src={imageUrl} alt={product.name} className="w-full h-full object-cover" />
          {isInactive && (
            <div className="absolute inset-0 bg-gray-900/50 flex items-center justify-center">
              <Badge variant="secondary" className="bg-gray-700 text-white">Inactive</Badge>
            </div>
          )}
        </div>
        <CardContent className="pt-3">
          <h3 className="font-semibold truncate text-navy-dark">{product.name}</h3>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {product.material && <Badge variant="outline" className="text-xs">
                {capitalize(product.material)}
              </Badge>}
            {product.karat && <Badge variant="outline" className="text-xs">
                {product.karat}
              </Badge>}
            {product.category && <Badge variant="outline" className="text-xs bg-gray-50">
                {capitalize(product.category)}
              </Badge>}
          </div>
          {product.weight && <p className="text-xs text-gray-500 mt-1">
              Weight: {product.weight}
            </p>}
        </CardContent>
        <CardFooter className="pt-0 pb-3 flex justify-between items-center">
          <div className="font-semibold text-gold">
            {product.priceOnRequest ? 'Price on Request' : product.price ? formatPrice(product.price) : '-'}
          </div>
          {isInCollection ? (
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-destructive hover:bg-destructive hover:text-destructive-foreground" 
              onClick={() => handleRemoveProduct(product.id)} 
              disabled={isRemovingProduct[product.id]}
            >
              {isRemovingProduct[product.id] ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash className="h-4 w-4" />}
            </Button>
          ) : (
            <Button 
              variant="ghost" 
              size="sm" 
              className={isInactive ? "text-muted-foreground" : "text-primary hover:bg-primary hover:text-primary-foreground"} 
              onClick={() => !isInactive && handleAddProduct(product.id)} 
              disabled={isAddingProduct[product.id] || isInactive}
              title={isInactive ? "Cannot add inactive product" : "Add product"}
            >
              {isAddingProduct[product.id] ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isInactive ? (
                <Ban className="h-4 w-4" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
            </Button>
          )}
        </CardFooter>
      </Card>
    );
  };

  // View toggle buttons
  const ViewToggle = () => (
    <div className="flex items-center gap-2 mb-4">
      <Button 
        variant={viewMode === 'grid' ? "secondary" : "outline"} 
        size="sm" 
        className="h-8 w-8 p-0" 
        onClick={() => setViewMode('grid')}
      >
        <LayoutGrid className="h-4 w-4" />
        <span className="sr-only">Grid view</span>
      </Button>
      <Button 
        variant={viewMode === 'table' ? "secondary" : "outline"} 
        size="sm" 
        className="h-8 w-8 p-0" 
        onClick={() => setViewMode('table')}
      >
        <LayoutList className="h-4 w-4" />
        <span className="sr-only">Table view</span>
      </Button>
    </div>
  );

  return <div className="space-y-8">
      {/* Current Products Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Products in this Collection</CardTitle>
          <div className="flex items-center gap-2">
            <ViewToggle />
            <Button onClick={() => setIsAddProductSheetOpen(true)} className="gap-2">
              <PackagePlus className="h-4 w-4" />
              Add Products
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {currentProductsLoading ? <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div> : currentProducts && currentProducts.length > 0 ? viewMode === 'grid' ? <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {currentProducts.map(product => <ProductCard key={product.id} product={product} isInCollection={true} />)}
              </div> : <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentProducts.map(product => <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell>
                        {product.status === 'inactive' ? (
                          <Badge variant="secondary" className="bg-gray-700 text-white">Inactive</Badge>
                        ) : (
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Active</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {product.priceOnRequest ? 'Price on Request' : product.price ? formatPrice(product.price) : '-'}
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive hover:text-destructive-foreground" onClick={() => handleRemoveProduct(product.id)} disabled={isRemovingProduct[product.id]}>
                          {isRemovingProduct[product.id] ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash className="h-4 w-4" />}
                        </Button>
                      </TableCell>
                    </TableRow>)}
                </TableBody>
              </Table> : <div className="text-center py-8 border rounded-lg bg-muted/30">
              <p className="text-muted-foreground">
                No products in this collection yet. Click 'Add Products' to add items to this collection.
              </p>
            </div>}
        </CardContent>
      </Card>

      {/* Add Products Sheet */}
      <Sheet open={isAddProductSheetOpen} onOpenChange={setIsAddProductSheetOpen}>
        <SheetContent className="w-full sm:max-w-lg md:max-w-xl lg:max-w-2xl">
          <SheetHeader>
            <SheetTitle>Add Products to Collection</SheetTitle>
          </SheetHeader>
          
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Available Products</h3>
              <ViewToggle />
            </div>
            
            {productsLoading ? <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div> : availableProducts.length > 0 ? viewMode === 'grid' ? <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-y-auto max-h-[calc(85vh-8rem)]">
                  {availableProducts.map(product => <ProductCard key={product.id} product={product} isInCollection={false} />)}
                </div> : <div className="overflow-y-auto max-h-[calc(85vh-8rem)]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead className="w-[100px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {availableProducts.map(product => <TableRow key={product.id}>
                          <TableCell className="font-medium">{product.name}</TableCell>
                          <TableCell>{product.category}</TableCell>
                          <TableCell>
                            {product.status === 'inactive' ? (
                              <Badge variant="secondary" className="bg-gray-700 text-white">Inactive</Badge>
                            ) : (
                              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Active</Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            {product.priceOnRequest ? 'Price on Request' : product.price ? formatPrice(product.price) : '-'}
                          </TableCell>
                          <TableCell>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className={product.status === 'inactive' ? "text-muted-foreground" : "text-primary hover:bg-primary hover:text-primary-foreground"} 
                              onClick={() => product.status === 'active' && handleAddProduct(product.id)} 
                              disabled={isAddingProduct[product.id] || product.status === 'inactive'}
                              title={product.status === 'inactive' ? "Cannot add inactive product" : "Add product"}
                            >
                              {isAddingProduct[product.id] ? <Loader2 className="h-4 w-4 animate-spin" /> : 
                                product.status === 'inactive' ? <Ban className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                            </Button>
                          </TableCell>
                        </TableRow>)}
                    </TableBody>
                  </Table>
                </div> : <div className="text-center py-8 border rounded-lg bg-muted/30">
                <p className="text-muted-foreground">
                  All available products have been added to this collection.
                </p>
              </div>}
          </div>
          
          <SheetFooter className="mt-4">
            <Button onClick={() => setIsAddProductSheetOpen(false)} variant="outline">
              Done
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>;
};

export default CollectionProductManager;
