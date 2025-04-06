
import { FC, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ProductFormData } from '@/types/product';
import ProductForm from '@/components/ProductForm';
import { saveProduct } from '@/services/productService';

const AddProduct: FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleSubmit = async (data: ProductFormData) => {
    setIsSubmitting(true);
    
    try {
      await saveProduct(data);
      toast.success('Product added successfully');
      navigate('/');
    } catch (error) {
      console.error('Error saving product:', error);
      toast.error('Failed to add product. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif mb-1">Add New Product</h1>
        <p className="text-muted-foreground">
          Add a new product to your catalog.
        </p>
      </div>
      
      <ProductForm onSubmit={handleSubmit} isLoading={isSubmitting} />
    </div>
  );
};

export default AddProduct;
