
import { FC, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Product } from '@/types/product';
import { getProductById, deleteProduct } from '@/services/productService';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2, ArrowLeft, FileText, Share } from 'lucide-react';
import { toast } from 'sonner';

const ProductDetails: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [copySuccess, setCopySuccess] = useState(false);
  const [deleting, setDeleting] = useState(false);
  
  useEffect(() => {
    if (id) {
      const fetchProduct = async () => {
        try {
          const fetchedProduct = await getProductById(id);
          setProduct(fetchedProduct || null);
        } catch (error) {
          console.error('Error fetching product:', error);
          toast.error('Failed to load product details');
        } finally {
          setLoading(false);
        }
      };
      
      fetchProduct();
    }
  }, [id]);

  const handleDelete = async () => {
    if (!product) return;
    
    if (window.confirm('Are you sure you want to delete this product?')) {
      setDeleting(true);
      
      try {
        const success = await deleteProduct(product.id);
        
        if (success) {
          toast.success('Product deleted successfully');
          navigate('/');
        } else {
          toast.error('Failed to delete product');
        }
      } catch (error) {
        console.error('Error deleting product:', error);
        toast.error('An error occurred while deleting the product');
      } finally {
        setDeleting(false);
      }
    }
  };

  // Share functionality
  const handleShareClick = () => {
    // Using /shared/product/ path instead of /product/
    const shareLink = `${window.location.origin}/shared/product/${id}`;
    
    if (navigator.share) {
      navigator.share({
        title: product?.name || 'Product Details',
        url: shareLink,
      }).catch(err => console.error('Error sharing:', err));
    } else {
      navigator.clipboard.writeText(shareLink).then(() => {
        setCopySuccess(true);
        toast.success('Link copied to clipboard!');
        setTimeout(() => setCopySuccess(false), 2000);
      }).catch(() => {
        toast.error('Failed to copy link');
      });
    }
  };

  if (loading) {
    return (
      <div className="py-12 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-gold border-r-transparent"></div>
        <p className="mt-4 text-gray-500">Loading product...</p>
      </div>
    );
  }

  if (!product) {
    // Special handling for shared links without product data
    return (
      <div className="py-12 text-center">
        <h2 className="text-2xl font-serif mb-2">Product not found</h2>
        <p className="text-muted-foreground mb-4">
          The product you are looking for does not exist or has been removed.
        </p>
        <p className="text-muted-foreground mb-6">
          This may happen when opening a shared link on a new device. 
          Products are currently stored in the browser's database.
        </p>
        <Button onClick={() => navigate('/')}>Browse Available Products</Button>
      </div>
    );
  }

  const formatPrice = (price?: number) => {
    if (price === undefined) return '';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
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
        
        <Button 
          variant="outline"
          onClick={handleShareClick}
          className={copySuccess ? 'bg-green-50 border-green-200' : ''}
        >
          <Share size={16} className="mr-1" /> {copySuccess ? 'Copied!' : 'Share'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Product Images */}
        <div className="space-y-4">
          {product.images.length > 0 ? (
            <div>
              <div className="aspect-[4/3] overflow-hidden rounded-md border mb-4">
                <img
                  src={product.images[0].url}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              
              {product.images.length > 1 && (
                <div className="flex gap-2 overflow-auto pb-2">
                  {product.images.map((image, index) => (
                    <div
                      key={image.id}
                      className="w-20 h-20 shrink-0 rounded overflow-hidden border"
                    >
                      <img
                        src={image.url}
                        alt={`${product.name} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="aspect-[4/3] bg-muted flex items-center justify-center rounded-md">
              <p className="text-muted-foreground">No images</p>
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-serif">{product.name}</h1>
              <Badge
                variant={product.status === 'active' ? 'default' : 'secondary'}
                className={product.status === 'active' ? 'bg-green-100 text-green-800 hover:bg-green-100' : ''}
              >
                {product.status === 'active' ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline">
                {product.material.charAt(0).toUpperCase() + product.material.slice(1)}
              </Badge>
              <Badge variant="outline">{product.karat}</Badge>
              <Badge variant="outline">{product.weight}</Badge>
            </div>

            <div className="mt-4 text-2xl font-semibold text-gold">
              {product.priceOnRequest ? 'Price on Request' : formatPrice(product.price)}
            </div>
          </div>

          {product.description && (
            <div className="mt-4">
              <h3 className="text-lg font-medium mb-2 font-serif">Description</h3>
              <p className="text-gray-600">{product.description}</p>
            </div>
          )}

          {product.gemstones.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-medium mb-2 font-serif">Gemstones</h3>
              <div className="space-y-2">
                {product.gemstones.map((gemstone, index) => (
                  <div key={index} className="p-3 border rounded-md">
                    <div className="font-medium">{gemstone.name}</div>
                    <div className="text-sm text-gray-500 mt-1">
                      {gemstone.quantity && <span>Quantity: {gemstone.quantity} • </span>}
                      {gemstone.weight && <span>Weight: {gemstone.weight} • </span>}
                      {gemstone.quality && <span>Quality: {gemstone.quality}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {product.certificates.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-medium mb-2 font-serif">Certificates</h3>
              <div className="space-y-2">
                {product.certificates.map((cert) => (
                  <div key={cert.id} className="flex items-center p-3 border rounded-md">
                    <FileText size={20} className="text-gold mr-2" />
                    <span>{cert.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-6 border-t flex gap-3">
            <Button
              variant="outline"
              onClick={() => navigate(`/edit-product/${product.id}`)}
              className="flex-1"
            >
              <Pencil size={16} className="mr-1" /> Edit
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              className="flex-1"
            >
              <Trash2 size={16} className="mr-1" /> Delete
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
