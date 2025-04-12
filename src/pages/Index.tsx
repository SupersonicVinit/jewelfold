
import { FC } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import Layout from '@/components/Layout';
import { Package, MessageSquare, Plus, ArrowRight } from 'lucide-react';

const Index: FC = () => {
  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-serif mb-4">Jewelry Collection Manager</h1>
          <p className="text-muted-foreground">
            Manage your jewelry inventory, handle quotation requests, and grow your business.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          <Link 
            to="/products" 
            className="border rounded-lg p-6 hover:border-primary hover:shadow-md transition-all flex items-center group"
          >
            <div className="mr-4 bg-primary/10 p-3 rounded-full">
              <Package className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-medium mb-1 flex items-center justify-between">
                Products 
                <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h2>
              <p className="text-sm text-muted-foreground">Manage your jewelry inventory</p>
            </div>
          </Link>

          <Link 
            to="/quotations" 
            className="border rounded-lg p-6 hover:border-primary hover:shadow-md transition-all flex items-center group"
          >
            <div className="mr-4 bg-primary/10 p-3 rounded-full">
              <MessageSquare className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-medium mb-1 flex items-center justify-between">
                Quotations
                <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h2>
              <p className="text-sm text-muted-foreground">View and respond to customer inquiries</p>
            </div>
          </Link>

          <Link 
            to="/add-product" 
            className="border rounded-lg p-6 hover:border-primary hover:shadow-md transition-all flex items-center group"
          >
            <div className="mr-4 bg-primary/10 p-3 rounded-full">
              <Plus className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-medium mb-1 flex items-center justify-between">
                Add Product
                <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h2>
              <p className="text-sm text-muted-foreground">Create a new jewelry listing</p>
            </div>
          </Link>
        </div>
      </div>
    </Layout>
  );
};

export default Index;
