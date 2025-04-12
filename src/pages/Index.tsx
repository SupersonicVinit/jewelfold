
import { FC } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Layout } from '@/components/Layout';
import { Package, MessageSquareDollar, Plus } from 'lucide-react';

const Index: FC = () => {
  return (
    <Layout>
      <div className="container mx-auto py-8 px-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
          <h1 className="text-3xl font-serif">Jewelry Collection</h1>
          
          <div className="flex flex-wrap gap-3 mt-4 md:mt-0">
            <Button asChild>
              <Link to="/products">
                <Package className="mr-2 h-4 w-4" /> Manage Products
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/quotations">
                <MessageSquareDollar className="mr-2 h-4 w-4" /> Quotation Requests
              </Link>
            </Button>
            <Button asChild>
              <Link to="/add-product">
                <Plus className="mr-2 h-4 w-4" /> Add Product
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          <Link 
            to="/products" 
            className="border rounded-lg p-6 hover:border-primary hover:shadow-md transition-all flex items-center"
          >
            <div className="mr-4 bg-primary/10 p-3 rounded-full">
              <Package className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-medium mb-1">Products</h2>
              <p className="text-sm text-gray-500">Manage your jewelry inventory</p>
            </div>
          </Link>

          <Link 
            to="/quotations" 
            className="border rounded-lg p-6 hover:border-primary hover:shadow-md transition-all flex items-center"
          >
            <div className="mr-4 bg-primary/10 p-3 rounded-full">
              <MessageSquareDollar className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-medium mb-1">Quotations</h2>
              <p className="text-sm text-gray-500">View and respond to customer inquiries</p>
            </div>
          </Link>

          <Link 
            to="/add-product" 
            className="border rounded-lg p-6 hover:border-primary hover:shadow-md transition-all flex items-center"
          >
            <div className="mr-4 bg-primary/10 p-3 rounded-full">
              <Plus className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-medium mb-1">Add Product</h2>
              <p className="text-sm text-gray-500">Create a new jewelry listing</p>
            </div>
          </Link>
        </div>
      </div>
    </Layout>
  );
};

export default Index;
