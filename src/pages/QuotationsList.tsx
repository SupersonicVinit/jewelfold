
import { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, Eye } from 'lucide-react';

interface QuotationRequest {
  id: string;
  product_id: string;
  quantity: number;
  size: string | null;
  notes: string | null;
  customer_name: string;
  customer_mobile: string;
  status: string;
  created_at: string;
  updated_at: string;
  product: {
    name: string;
  };
}

const QuotationsList: FC = () => {
  const [quotations, setQuotations] = useState<QuotationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuotations = async () => {
      try {
        const { data, error } = await supabase
          .from('quotation_requests')
          .select(`
            *,
            product:products(name)
          `)
          .order('created_at', { ascending: false });

        if (error) {
          throw error;
        }

        setQuotations(data || []);
      } catch (error) {
        console.error('Error fetching quotations:', error);
        toast.error('Failed to load quotation requests');
      } finally {
        setLoading(false);
      }
    };

    fetchQuotations();
  }, []);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-800 hover:bg-yellow-50">Pending</Badge>;
      case 'approved':
        return <Badge variant="outline" className="bg-green-50 text-green-800 hover:bg-green-50">Approved</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="bg-red-50 text-red-800 hover:bg-red-50">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const viewProductDetails = (productId: string) => {
    navigate(`/product/${productId}`);
  };

  if (loading) {
    return (
      <div className="py-12 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-gold border-r-transparent"></div>
        <p className="mt-4 text-gray-500">Loading quotation requests...</p>
      </div>
    );
  }

  if (quotations.length === 0) {
    return (
      <div className="py-12 text-center">
        <h2 className="text-2xl font-serif mb-4">No Quotation Requests</h2>
        <p className="text-muted-foreground mb-6">
          You haven't received any quotation requests yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-serif">Quotation Requests</h1>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Product</TableHead>
            <TableHead>Quantity</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {quotations.map((quotation) => (
            <TableRow key={quotation.id}>
              <TableCell className="font-medium">
                {formatDate(quotation.created_at)}
              </TableCell>
              <TableCell>
                <div>
                  <div className="font-medium">{quotation.customer_name}</div>
                  <div className="text-sm text-muted-foreground">{quotation.customer_mobile}</div>
                </div>
              </TableCell>
              <TableCell>{quotation.product?.name || 'Unknown'}</TableCell>
              <TableCell>
                <div className="flex flex-col">
                  <span>{quotation.quantity}</span>
                  {quotation.size && (
                    <span className="text-xs text-muted-foreground">Size: {quotation.size}</span>
                  )}
                </div>
              </TableCell>
              <TableCell>{getStatusBadge(quotation.status)}</TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <span className="sr-only">Open menu</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => viewProductDetails(quotation.product_id)}>
                      <Eye className="mr-2 h-4 w-4" />
                      <span>View Product</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default QuotationsList;
