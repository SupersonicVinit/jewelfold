
import { FC, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ProductFormData } from '@/types/product';
import ProductForm from '@/components/ProductForm';
import { getProductById, updateProduct } from '@/services/productService';

const EditProduct: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [initialData, setInitialData] = useState<ProductFormData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  useEffect(() => {
    if (id) {
      const fetchProduct = async () => {
        try {
          const product = await getProductById(id);
          
          if (product) {
            const formData: ProductFormData = {
              name: product.name,
              description: product.description || '',
              price: product.price,
              priceOnRequest: product.priceOnRequest,
              material: product.material,
              weight: product.weight,
              karat: product.karat,
              category: product.category || 'ring', // Default to 'ring' if category doesn't exist
              gemstones: product.gemstones,
              certificates: product.certificates,
              images: product.images,
              status: product.status,
            };
            
            setInitialData(formData);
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
  }, [id]);

  const handleSubmit = async (data: ProductFormData) => {
    if (!id) return;
    
    setIsSubmitting(true);
    
    try {
      const result = await updateProduct(id, data);
      
      if (result) {
        toast.success('Product updated successfully');
        navigate(`/product/${id}`);
      } else {
        toast.error('Failed to update product');
      }
    } catch (error) {
      console.error('Error updating product:', error);
      toast.error('Failed to update product. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-12 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-gold border-r-transparent"></div>
        <p className="mt-4 text-gray-500">Loading product...</p>
      </div>
    );
  }

  if (!initialData) {
    return (
      <div className="py-12 text-center">
        <h2 className="text-2xl font-serif mb-2">Product not found</h2>
        <p className="text-muted-foreground mb-6">
          The product you are trying to edit does not exist or has been removed.
        </p>
        <button 
          onClick={() => navigate('/')} 
          className="bg-gold hover:bg-gold-dark text-white py-2 px-4 rounded"
        >
          Back to Products
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif mb-1">Edit Product</h1>
        <p className="text-muted-foreground">
          Make changes to your product information.
        </p>
      </div>
      
      <ProductForm 
        initialData={initialData} 
        onSubmit={handleSubmit} 
        isLoading={isSubmitting}
      />
    </div>
  );
};

export default EditProduct;
