import { FC, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Product } from '@/types/product';
import { getProductById } from '@/services/productService';
import { SHARED_WORKSPACE_ID } from "@/constants/sharedWorkspaceId";
import { toast } from 'sonner';
import SharedProductView from '@/components/SharedProductView';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';
import { SharedPortalAccessGate } from "@/components/shared/SharedPortalAccessGate";

const SharedProduct: FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem('currentWorkspaceId') !== SHARED_WORKSPACE_ID) {
      localStorage.setItem('currentWorkspaceId', SHARED_WORKSPACE_ID);
    }
  }, []);

  useEffect(() => {
    if (id) {
      const fetchProduct = async () => {
        try {
          const fetchedProduct = await getProductById(id, SHARED_WORKSPACE_ID);
          if (fetchedProduct && fetchedProduct.status !== 'active') {
            toast.error('This product is currently inactive and cannot be shared');
            setProduct(null);
          } else {
            setProduct(fetchedProduct || null);
          }
        } catch (error) {
          console.error('Error fetching product:', error);
          toast.error('Failed to load product details');
        } finally {
          setLoading(false);
        }
      };
      fetchProduct();
    }
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="py-12 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-gold border-r-transparent"></div>
        <p className="mt-4 text-gray-500">Loading product...</p>
      </div>
    );
  }

  if (product && product.status !== 'active') {
    return (
      <div className="py-12">
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Product Unavailable</AlertTitle>
          <AlertDescription>
            This product is currently inactive and cannot be shared.
          </AlertDescription>
        </Alert>
        <Button onClick={() => navigate('/shared/collection')}>Browse Available Products</Button>
      </div>
    );
  }

  return (
    <SharedPortalAccessGate>
      <SharedProductView
        product={product}
        loading={loading}
        isSharedView={true}
      />
    </SharedPortalAccessGate>
  );
};

export default SharedProduct;
