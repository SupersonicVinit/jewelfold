
import { FC } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Package, MessageSquareQuote, FolderOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

const MobileNavigation: FC = () => {
  const location = useLocation();
  
  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 border-t bg-background flex justify-around items-center h-16 z-50">
      <Link 
        to="/" 
        className={cn(
          "flex flex-col items-center justify-center px-4 py-2 w-full transition-colors",
          isActive('/') ? "text-gold" : "text-muted-foreground"
        )}
      >
        <Package size={20} />
        <span className="text-xs mt-1">Products</span>
      </Link>
      
      <Link 
        to="/collections" 
        className={cn(
          "flex flex-col items-center justify-center px-4 py-2 w-full transition-colors",
          isActive('/collections') ? "text-gold" : "text-muted-foreground"
        )}
      >
        <FolderOpen size={20} />
        <span className="text-xs mt-1">Collections</span>
      </Link>
      
      <Link 
        to="/quotations" 
        className={cn(
          "flex flex-col items-center justify-center px-4 py-2 w-full transition-colors",
          isActive('/quotations') ? "text-gold" : "text-muted-foreground"
        )}
      >
        <MessageSquareQuote size={20} />
        <span className="text-xs mt-1">Quotations</span>
      </Link>
    </div>
  );
};

export default MobileNavigation;
