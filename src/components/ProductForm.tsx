
import { FC, useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ProductFormData, Material, Karat, ProductStatus, Gemstone, ProductImage, Certificate, ProductCategory } from '@/types/product';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import ImageUploader from './ImageUploader';
import CertificateUploader from './CertificateUploader';
import GemstoneInput from './GemstoneInput';
import { generateId } from '@/utils/fileUtils';

interface ProductFormProps {
  initialData?: Partial<ProductFormData>;
  onSubmit: (data: ProductFormData) => void;
  isLoading?: boolean;
}

const ProductForm: FC<ProductFormProps> = ({ 
  initialData, 
  onSubmit, 
  isLoading = false 
}) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<ProductFormData>({
    name: initialData?.name || '',
    description: initialData?.description || '',
    price: initialData?.price,
    priceOnRequest: initialData?.priceOnRequest || false,
    material: initialData?.material || 'gold',
    weight: initialData?.weight || '',
    karat: initialData?.karat || '18K',
    category: initialData?.category || 'ring',
    gemstones: initialData?.gemstones || [],
    certificates: initialData?.certificates || [],
    images: initialData?.images || [],
    status: initialData?.status || 'active',
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name.trim()) {
      toast.error("Product name is required");
      return;
    }
    
    if (formData.images.length === 0) {
      toast.error("At least one product image is required");
      return;
    }
    
    if (!formData.weight.trim()) {
      toast.error("Product weight is required");
      return;
    }
    
    // Submit the form
    onSubmit(formData);
  };

  const updateField = <K extends keyof ProductFormData>(
    field: K, 
    value: ProductFormData[K]
  ) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const setGemstones = (gemstones: Gemstone[]) => {
    updateField('gemstones', gemstones);
  };

  const setImages = (images: ProductImage[]) => {
    updateField('images', images);
  };

  const setCertificates = (certificates: Certificate[]) => {
    updateField('certificates', certificates);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <h3 className="text-lg font-semibold font-serif mb-4">Product Images</h3>
          <ImageUploader 
            images={formData.images}
            onChange={setImages}
          />
        </div>
        
        <div className="md:col-span-2 space-y-6">
          <div>
            <h3 className="text-lg font-semibold font-serif mb-4">Basic Information</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium block mb-1">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="Enter product name"
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium block mb-1">
                  Product Category <span className="text-red-500">*</span>
                </label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => updateField('category', value as ProductCategory)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select product category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ring">Ring</SelectItem>
                    <SelectItem value="necklace">Necklace</SelectItem>
                    <SelectItem value="bracelet">Bracelet</SelectItem>
                    <SelectItem value="earring">Earring</SelectItem>
                    <SelectItem value="pendant">Pendant</SelectItem>
                    <SelectItem value="anklet">Anklet</SelectItem>
                    <SelectItem value="brooch">Brooch</SelectItem>
                    <SelectItem value="watch">Watch</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium block mb-1">
                  Description
                </label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Enter product description"
                  className="w-full h-24"
                />
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold font-serif mb-4">Pricing & Details</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Price on Request</label>
                <Switch
                  checked={formData.priceOnRequest}
                  onCheckedChange={(checked) => {
                    updateField('priceOnRequest', checked);
                    if (checked) {
                      updateField('price', undefined);
                    }
                  }}
                />
              </div>
              
              {!formData.priceOnRequest && (
                <div>
                  <label className="text-sm font-medium block mb-1">
                    Price <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.price || ''}
                    onChange={(e) => updateField('price', e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="0.00"
                    className="w-full"
                  />
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1">
                    Material <span className="text-red-500">*</span>
                  </label>
                  <Select
                    value={formData.material}
                    onValueChange={(value) => updateField('material', value as Material)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select material" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gold">Gold</SelectItem>
                      <SelectItem value="silver">Silver</SelectItem>
                      <SelectItem value="platinum">Platinum</SelectItem>
                      <SelectItem value="imitation">Imitation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="text-sm font-medium block mb-1">
                    Weight <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={formData.weight}
                    onChange={(e) => updateField('weight', e.target.value)}
                    placeholder="e.g., 5.2g"
                    className="w-full"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium block mb-1">
                    Karat <span className="text-red-500">*</span>
                  </label>
                  <Select
                    value={formData.karat}
                    onValueChange={(value) => updateField('karat', value as Karat)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select karat" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10K">10K</SelectItem>
                      <SelectItem value="14K">14K</SelectItem>
                      <SelectItem value="18K">18K</SelectItem>
                      <SelectItem value="22K">22K</SelectItem>
                      <SelectItem value="24K">24K</SelectItem>
                      <SelectItem value="N/A">N/A</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold font-serif mb-4">Gemstones</h3>
            <GemstoneInput 
              gemstones={formData.gemstones}
              onChange={setGemstones}
            />
          </div>
          
          <div>
            <h3 className="text-lg font-semibold font-serif mb-4">Certificates</h3>
            <CertificateUploader
              certificates={formData.certificates}
              onChange={setCertificates}
            />
          </div>
          
          <div>
            <h3 className="text-lg font-semibold font-serif mb-4">Product Status</h3>
            <div className="space-y-2">
              <Select
                value={formData.status}
                onValueChange={(value) => updateField('status', value as ProductStatus)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">
                {formData.status === 'active' 
                  ? 'Active products are visible in your catalog.'
                  : 'Inactive products are hidden from your catalog.'}
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex justify-end space-x-3 pt-4 border-t">
        <Button 
          type="button" 
          variant="outline" 
          onClick={() => navigate('/')}
        >
          Cancel
        </Button>
        <Button 
          type="submit" 
          className="bg-gold hover:bg-gold-dark text-white"
          disabled={isLoading}
        >
          {isLoading ? 'Saving...' : 'Save Product'}
        </Button>
      </div>
    </form>
  );
};

export default ProductForm;
