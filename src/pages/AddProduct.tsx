
import { FC, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProductFormData } from '@/types/product';
import ProductForm from '@/components/ProductForm';
import { saveProduct } from '@/services/productService';
import { toast } from "@/hooks/use-toast";

const AddProduct: FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleSubmit = async (data: ProductFormData) => {
    setIsSubmitting(true);
    
    try {
      await saveProduct(data);
      toast({
        title: "Success",
        description: "Product added successfully",
        variant: "default"
      });
      navigate('/');
    } catch (error) {
      console.error('Error saving product:', error);
      toast({
        title: "Error",
        description: "Failed to add product. Please try again.",
        variant: "destructive"
      });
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
