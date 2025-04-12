
import { FC, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Product } from '@/types/product';
import { getProductById } from '@/services/productService';
import { toast } from 'sonner';
import SharedProductView from '@/components/SharedProductView';

const SharedProduct: FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      const fetchProduct = async () => {
        try {
          const fetchedProduct = await getProductById(id);
          setProduct(fetchedProduct || null);
        } catch (error) {
          console.error('Error fetching product:', error);
          toast.error('Failed to load product details');
        } finally {
          setLoading(false);
        }
      };
      
      fetchProduct();
    }
  }, [id]);

  return (
    <SharedProductView product={product} loading={loading} />
  );
};

export default SharedProduct;
