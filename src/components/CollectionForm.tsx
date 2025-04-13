
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { CollectionFormData } from '@/types/collection';
import { FolderOpen, Upload } from 'lucide-react';

const formSchema = z.object({
  name: z.string().min(1, { message: 'Collection name is required' }),
  description: z.string().optional(),
});

interface CollectionFormProps {
  initialData?: CollectionFormData;
  onSubmit: (data: CollectionFormData) => void;
  isSubmitting: boolean;
}

const CollectionForm: React.FC<CollectionFormProps> = ({
  initialData,
  onSubmit,
  isSubmitting,
}) => {
  const [coverImage, setCoverImage] = useState<File | null>(
    initialData?.cover_image || null
  );
  const [coverImagePreview, setCoverImagePreview] = useState<string | null>(
    initialData?.cover_image ? URL.createObjectURL(initialData.cover_image) : null
  );

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialData?.name || '',
      description: initialData?.description || '',
    },
  });

  const handleFormSubmit = (values: z.infer<typeof formSchema>) => {
    // Make sure to include the name when submitting
    onSubmit({
      name: values.name, // Ensure name is always defined
      description: values.description,
      cover_image: coverImage,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverImage(file);
      setCoverImagePreview(URL.createObjectURL(file));
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
        <div className="space-y-4">
          <div className="border rounded-md p-4">
            <FormLabel>Cover Image</FormLabel>
            <div className="mt-2 relative">
              <div className="border rounded-md overflow-hidden h-48 bg-muted flex items-center justify-center">
                {coverImagePreview ? (
                  <img
                    src={coverImagePreview}
                    alt="Cover Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    <FolderOpen size={48} />
                    <span className="text-sm mt-2">No image selected</span>
                  </div>
                )}
              </div>
              <div className="mt-2">
                <Input
                  id="cover-image"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <label
                  htmlFor="cover-image"
                  className="inline-flex items-center justify-center px-4 py-2 border border-input rounded-md text-sm font-medium bg-background hover:bg-accent cursor-pointer"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {coverImagePreview ? 'Change Image' : 'Upload Image'}
                </label>
              </div>
            </div>
          </div>

          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input placeholder="Collection name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description (Optional)</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Enter a description for the collection"
                    className="resize-none h-24"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Collection'}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default CollectionForm;
