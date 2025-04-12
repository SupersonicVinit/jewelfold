
import React from 'react';
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const formSchema = z.object({
  quantity: z.coerce.number().min(1, "Quantity must be at least 1"),
  size: z.string().optional(),
  notes: z.string().optional(),
  customerName: z.string().min(2, "Name is required"),
  customerMobile: z.string().length(10, "Mobile number must be 10 digits"),
});

type FormValues = z.infer<typeof formSchema>;

interface RequestQuoteFormProps {
  productId: string;
}

const RequestQuoteForm: React.FC<RequestQuoteFormProps> = ({ productId }) => {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      quantity: 1,
      size: "",
      notes: "",
      customerName: "",
      customerMobile: "",
    },
  });
  
  const [submitting, setSubmitting] = React.useState(false);
  
  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    
    try {
      const { data, error } = await supabase
        .from('quotation_requests')
        .insert({
          product_id: productId,
          quantity: values.quantity,
          size: values.size || null,
          notes: values.notes || null,
          customer_name: values.customerName,
          customer_mobile: values.customerMobile
        });
        
      if (error) {
        throw error;
      }
      
      toast.success("Quote request submitted successfully!");
      form.reset();
    } catch (error) {
      console.error("Error submitting quote request:", error);
      toast.error("Failed to submit quote request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="border rounded-lg p-6 mt-8 bg-gray-50">
      <h3 className="text-lg font-serif font-medium mb-4">Request a Quote</h3>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantity*</FormLabel>
                  <FormControl>
                    <Input type="number" min="1" {...field} />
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
                  <FormLabel>Size (Optional)</FormLabel>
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
                  <Input type="tel" maxLength={10} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Additional Notes (Optional)</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Any special requirements or questions?"
                    className="min-h-24"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <Button 
            type="submit" 
            className="w-full mt-4" 
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Request Quote"}
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default RequestQuoteForm;
