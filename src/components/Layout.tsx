
import { FC, ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import Header from './Header';
import AppSidebar from './AppSidebar';
import MobileNavigation from './MobileNavigation';

interface LayoutProps {
  children: ReactNode;
}

const Layout: FC<LayoutProps> = ({ children }) => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex flex-col w-full bg-background">
        <Header />
        <div className="flex flex-1">
          <AppSidebar />
          <main className="flex-1">
            <div className="container py-6 md:py-10 pb-20 md:pb-6">
              {children}
            </div>
          </main>
        </div>
        <MobileNavigation />
        <footer className="py-6 border-t hidden md:block">
          <div className="container text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} GemVault Catalog Manager. All rights reserved.
          </div>
        </footer>
      </div>
    </SidebarProvider>
  );
};

export default Layout;
