
import { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertCircle, ArrowLeft, CheckCircle, XCircle } from 'lucide-react';

type QuotationStatus = 'pending' | 'approved' | 'rejected';

interface Quotation {
  id: string;
  product_id: string;
  product_name?: string;
  quantity: number;
  size: string | null;
  notes: string | null;
  customer_name: string;
  customer_mobile: string;
  status: QuotationStatus;
  created_at: string;
  updated_at: string;
}

const Quotations: FC = () => {
  const navigate = useNavigate();
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuotations = async () => {
      try {
        // Fetch quotation requests
        const { data: quotesData, error: quotesError } = await supabase
          .from('quotation_requests')
          .select('*')
          .order('created_at', { ascending: false });

        if (quotesError) throw quotesError;

        if (quotesData && quotesData.length > 0) {
          // Get all product IDs to fetch their names
          const productIds = [...new Set(quotesData.map(quote => quote.product_id))];
          
          // Fetch product names
          const { data: productsData, error: productsError } = await supabase
            .from('products')
            .select('id, name')
            .in('id', productIds);

          if (productsError) throw productsError;

          // Create a map of product IDs to names
          const productMap = new Map();
          if (productsData) {
            productsData.forEach(product => {
              productMap.set(product.id, product.name);
            });
          }

          // Merge product names into quotation data
          const enrichedQuotations = quotesData.map(quote => ({
            ...quote,
            product_name: productMap.get(quote.product_id) || 'Unknown Product',
            status: quote.status as QuotationStatus
          }));

          setQuotations(enrichedQuotations as Quotation[]);
        } else {
          setQuotations([]);
        }
      } catch (error) {
        console.error('Error fetching quotations:', error);
        toast.error('Failed to load quotations');
      } finally {
        setLoading(false);
      }
    };

    fetchQuotations();
  }, []);

  const updateQuotationStatus = async (id: string, status: QuotationStatus) => {
    try {
      const { error } = await supabase
        .from('quotation_requests')
        .update({ status })
        .eq('id', id);

      if (error) throw error;

      setQuotations(prev => 
        prev.map(quote => quote.id === id ? { ...quote, status } : quote)
      );
      
      toast.success(`Quotation ${status}`);
    } catch (error) {
      console.error('Error updating quotation:', error);
      toast.error('Failed to update quotation status');
    }
  };

  const getStatusBadge = (status: QuotationStatus) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-800 border-yellow-200">Pending</Badge>;
      case 'approved':
        return <Badge variant="outline" className="bg-green-50 text-green-800 border-green-200">Approved</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="bg-red-50 text-red-800 border-red-200">Rejected</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy');
    } catch (error) {
      return 'Invalid Date';
    }
  };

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
        
        <h1 className="text-2xl font-serif">Quotation Requests</h1>
      </div>

      {loading ? (
        <div className="py-12 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-gold border-r-transparent"></div>
          <p className="mt-4 text-gray-500">Loading quotations...</p>
        </div>
      ) : quotations.length === 0 ? (
        <div className="py-12 text-center border rounded-lg">
          <AlertCircle className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-medium">No quotation requests yet</h3>
          <p className="mt-2 text-gray-500">
            When customers request quotes for your products, they will appear here.
          </p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quotations.map((quote) => (
                <TableRow key={quote.id}>
                  <TableCell className="font-medium">{formatDate(quote.created_at)}</TableCell>
                  <TableCell>{quote.product_name}</TableCell>
                  <TableCell>
                    <div>{quote.customer_name}</div>
                    <div className="text-xs text-gray-500">{quote.customer_mobile}</div>
                  </TableCell>
                  <TableCell>
                    <div>{quote.quantity}</div>
                    {quote.size && <div className="text-xs text-gray-500">Size: {quote.size}</div>}
                  </TableCell>
                  <TableCell>{getStatusBadge(quote.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {quote.status === 'pending' && (
                        <>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="h-8 border-green-200 text-green-700 hover:bg-green-50 hover:text-green-800"
                            onClick={() => updateQuotationStatus(quote.id, 'approved')}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" /> Approve
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="h-8 border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                            onClick={() => updateQuotationStatus(quote.id, 'rejected')}
                          >
                            <XCircle className="h-4 w-4 mr-1" /> Reject
                          </Button>
                        </>
                      )}
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="h-8" 
                        onClick={() => navigate(`/product/${quote.product_id}`)}
                      >
                        View Product
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default Quotations;
