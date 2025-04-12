
import { FC } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Package, MessageSquare, Home, Plus } from 'lucide-react';

const MobileNavigation: FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const menuItems = [
    {
      title: "Home",
      path: "/",
      icon: Home,
    },
    {
      title: "Products",
      path: "/products",
      icon: Package,
    },
    {
      title: "Quotations",
      path: "/quotations",
      icon: MessageSquare,
    },
    {
      title: "Add",
      path: "/add-product",
      icon: Plus,
    }
  ];

  return (
    <div className="fixed bottom-0 left-0 z-50 w-full h-16 bg-background border-t md:hidden">
      <div className="grid h-full grid-cols-4">
        {menuItems.map((item) => (
          <button
            key={item.title}
            type="button"
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center justify-center ${
              location.pathname === item.path 
                ? 'text-primary' 
                : 'text-muted-foreground hover:text-primary'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-xs">{item.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MobileNavigation;
