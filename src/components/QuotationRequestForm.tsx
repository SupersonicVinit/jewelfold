
import { FC, useState } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

// Define the form schema
const formSchema = z.object({
  quantity: z.number().min(1, 'Quantity must be at least 1'),
  size: z.string().optional(),
  notes: z.string().optional(),
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  customerMobile: z.string().regex(/^\d{10}$/, 'Mobile number must be 10 digits'),
});

type FormValues = z.infer<typeof formSchema>;

interface QuotationRequestFormProps {
  productId: string;
  onSuccess?: () => void;
}

const QuotationRequestForm: FC<QuotationRequestFormProps> = ({ productId, onSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      quantity: 1,
      size: '',
      notes: '',
      customerName: '',
      customerMobile: '',
    },
  });

  // Handle form submission
  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    
    try {
      // Insert the quotation request
      const { error } = await supabase.from('quotation_requests').insert({
        product_id: productId,
        quantity: values.quantity,
        size: values.size || null,
        notes: values.notes || null,
        customer_name: values.customerName,
        customer_mobile: values.customerMobile,
      });
      
      if (error) {
        throw error;
      }
      
      toast.success('Quotation request submitted successfully');
      form.reset();
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('Error submitting quotation request:', error);
      toast.error('Failed to submit quotation request');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantity*</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min={1} 
                    {...field} 
                    onChange={(e) => field.onChange(parseInt(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="size"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Size (optional)</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Additional Notes (optional)</FormLabel>
              <FormControl>
                <Textarea {...field} rows={3} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="customerName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Your Name*</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="customerMobile"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mobile Number* (10 digits)</FormLabel>
                <FormControl>
                  <Input {...field} maxLength={10} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <Button 
          type="submit" 
          className="w-full" 
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : 'Request Quotation'}
        </Button>
      </form>
    </Form>
  );
};

export default QuotationRequestForm;
