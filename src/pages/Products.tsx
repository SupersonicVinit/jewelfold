
import { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Plus } from 'lucide-react';
import ProductsList from './ProductsList';

const Products: FC = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="mr-2"
        >
          <ArrowLeft size={16} className="mr-1" /> Back
        </Button>
        
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-serif">Products</h1>
          <Button 
            size="sm"
            onClick={() => navigate('/add-product')}
            className="ml-4"
          >
            <Plus size={16} className="mr-1" /> Add Product
          </Button>
        </div>
      </div>
      
      <ProductsList />
    </div>
  );
};

export default Products;
