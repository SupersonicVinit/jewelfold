
import { FC, ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import Header from './Header';
import AppSidebar from './AppSidebar';
import MobileNavigation from './MobileNavigation';
import { useIsMobile } from '@/hooks/use-mobile';

interface LayoutProps {
  children: ReactNode;
}

const Layout: FC<LayoutProps> = ({ children }) => {
  const isMobile = useIsMobile();

  return (
    <SidebarProvider defaultOpen={!isMobile}>
      <div className="min-h-screen flex flex-col w-full bg-background">
        <Header />
        <div className="flex flex-1">
          {/* Desktop sidebar - hidden on mobile */}
          <div className="hidden md:block">
            <AppSidebar />
          </div>
          
          {/* Main content */}
          <main className="flex-1 pb-16 md:pb-6">
            <div className="container py-6 md:py-10">
              {children}
            </div>
          </main>
        </div>
        
        {/* Mobile bottom navigation */}
        <MobileNavigation />
        
        <footer className="hidden md:block py-6 border-t">
          <div className="container text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} GemVault Catalog Manager. All rights reserved.
          </div>
        </footer>
      </div>
    </SidebarProvider>
  );
};

export default Layout;
