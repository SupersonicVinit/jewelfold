
import { FC, useState, useRef, ChangeEvent, DragEvent } from 'react';
import { Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProductImage } from '@/types/product';
import { createFilePreview, generateId, isImageFile } from '@/utils/fileUtils';
import { useToast } from '@/components/ui/use-toast';

interface ImageUploaderProps {
  images: ProductImage[];
  onChange: (images: ProductImage[]) => void;
  maxImages?: number;
}

const ImageUploader: FC<ImageUploaderProps> = ({ 
  images, 
  onChange, 
  maxImages = 5
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(Array.from(e.target.files));
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const addFiles = (files: File[]) => {
    const imageFiles = files.filter(isImageFile);
    
    if (imageFiles.length === 0) {
      toast({
        title: "Invalid files",
        description: "Please select only image files (JPG, PNG, etc.)",
        variant: "destructive"
      });
      return;
    }

    if (images.length + imageFiles.length > maxImages) {
      toast({
        title: "Too many images",
        description: `You can upload a maximum of ${maxImages} images`,
        variant: "destructive"
      });
      return;
    }

    const newImages = imageFiles.map(file => ({
      url: createFilePreview(file),
      file,
      id: generateId()
    }));

    onChange([...images, ...newImages]);
  };

  const removeImage = (id: string) => {
    const updatedImages = images.filter(image => image.id !== id);
    onChange(updatedImages);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 mb-2">
        {images.map(image => (
          <div 
            key={image.id} 
            className="relative h-24 w-24 rounded-md border overflow-hidden group"
          >
            <img 
              src={image.url} 
              alt="Product" 
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => removeImage(image.id)}
              className="absolute top-1 right-1 bg-white/80 hover:bg-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X size={14} className="text-red-500" />
            </button>
          </div>
        ))}
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-md p-6 text-center transition-colors ${
          isDragging ? 'border-gold bg-gold/5' : 'border-gray-300 hover:border-gold/50'
        } ${images.length >= maxImages ? 'opacity-50 pointer-events-none' : ''}`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          multiple
          className="hidden"
          disabled={images.length >= maxImages}
        />

        <Upload className="mx-auto h-10 w-10 text-gray-400 mb-2" />
        <p className="text-sm text-gray-500 mb-1">
          Drag & drop product images here
        </p>
        <p className="text-xs text-gray-400 mb-4">
          PNG, JPG, GIF up to 5MB
        </p>
        <Button 
          type="button" 
          variant="outline" 
          onClick={() => fileInputRef.current?.click()}
          disabled={images.length >= maxImages}
        >
          Select Files
        </Button>
        <p className="text-xs text-gray-400 mt-4">
          {images.length} of {maxImages} images
        </p>
      </div>
    </div>
  );
};

export default ImageUploader;
