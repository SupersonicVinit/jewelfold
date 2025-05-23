import { FC, useState } from 'react';
import { Product } from '@/types/product';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import QuotationRequestForm from './QuotationRequestForm';
import WatermarkOverlay from './WatermarkOverlay';
import { usePrintScreenDetection } from '@/hooks/usePrintScreenDetection';

interface SharedProductViewProps {
  product: Product | null;
  loading: boolean;
  isSharedView?: boolean;
}

const SharedProductView: FC<SharedProductViewProps> = ({ product, loading, isSharedView = false }) => {
  const navigate = useNavigate();
  const [showQuoteForm, setShowQuoteForm] = useState(false);
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);
  
  if (loading) {
    return (
      <div className="py-12 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-gold border-r-transparent"></div>
        <p className="mt-4 text-gray-500">Loading product...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="py-12 text-center">
        <h2 className="text-2xl font-serif mb-2">Product not found</h2>
        <p className="text-muted-foreground mb-4">
          The product you are looking for does not exist or has been removed.
        </p>
        <p className="text-muted-foreground mb-6">
          This may happen when opening a shared link on a new device. 
          Products are stored in the database.
        </p>
        {isSharedView ? (
          <Button onClick={() => navigate('/shared/collection')}>Browse Available Products</Button>
        ) : (
          <Button onClick={() => navigate('/')}>Browse Available Products</Button>
        )}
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

  // Helper function to safely capitalize the first letter of a string
  const capitalize = (str?: string): string => {
    if (!str) return 'N/A';
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const handleQuoteSuccess = () => {
    setShowQuoteForm(false);
    setQuoteSubmitted(true);
  };

  // Determine where to navigate on back button press
  const handleBackNavigation = () => {
    if (isSharedView) {
      // Redirect to the new shared portal home
      navigate('/shared');
    } else {
      navigate('/'); // Go to home if internal view
    }
  };

  // Add screenshot detection for shared view only
  usePrintScreenDetection({
    blurPage: !!isSharedView
  });

  return (
    <div className="space-y-6 relative">
      {isSharedView && <WatermarkOverlay />}
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="ghost"
          onClick={handleBackNavigation}
          className="mr-2"
        >
          <ArrowLeft size={16} className="mr-1" /> Back
        </Button>
        
        {isSharedView && (
          <Badge variant="outline" className="px-3 py-1 bg-gray-50">
            Shared Product
          </Badge>
        )}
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
              {!isSharedView && (
                <Badge
                  variant={product.status === 'active' ? 'default' : 'secondary'}
                  className={product.status === 'active' ? 'bg-green-100 text-green-800 hover:bg-green-100' : ''}
                >
                  {product.status === 'active' ? 'Active' : 'Inactive'}
                </Badge>
              )}
            </div>
            
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline">
                {capitalize(product.material)}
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
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gold mr-2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <polyline points="10 9 9 9 8 9" />
                    </svg>
                    <span>{cert.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-6 border-t">
            {quoteSubmitted ? (
              <div className="bg-green-50 p-4 rounded-md border border-green-200">
                <h3 className="text-green-800 font-medium">Quotation Request Submitted</h3>
                <p className="text-green-700 mt-1">
                  Thank you for your interest! We've received your quotation request and will get back to you shortly.
                </p>
              </div>
            ) : showQuoteForm ? (
              <div>
                <h3 className="text-lg font-medium mb-4 font-serif">Request Quotation</h3>
                <QuotationRequestForm 
                  productId={product.id} 
                  onSuccess={handleQuoteSuccess}
                />
              </div>
            ) : (
              <div>
                <p className="text-sm text-muted-foreground mb-4">
                  Interested in this product? Request a quotation to get more information.
                </p>
                <Button 
                  onClick={() => setShowQuoteForm(true)}
                  className="w-full"
                >
                  Request Quotation
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SharedProductView;
