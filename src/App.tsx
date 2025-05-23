import React from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AddProduct from "./pages/AddProduct";
import ProductDetails from "./pages/ProductDetails";
import EditProduct from "./pages/EditProduct";
import SharedProduct from "./pages/SharedProduct";
import Quotations from "./pages/Quotations";
import Collections from "./pages/collections/Collections";
import NewCollection from "./pages/collections/NewCollection";
import CollectionDetails from "./pages/collections/CollectionDetails";
import EditCollection from "./pages/collections/EditCollection";
import SharedCollection from "./pages/shared/SharedCollection";
import SharedCollections from "./pages/shared/SharedCollections";
import SharedProducts from "./pages/shared/SharedProducts";
import Auth from "./pages/Auth";
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AccountSettings } from './components/auth/AccountSettings';
import { WorkspaceProvider } from './context/WorkspaceProvider';
import SharedPortalHome from "./pages/shared/SharedPortalHome";
import CustomersList from "./pages/CustomersList";
import CustomerProfile from "./pages/CustomerProfile";
import CustomerCreate from "./pages/CustomerCreate";
import Settings from "./pages/Settings";
import Analytics from "./pages/Analytics";

// Create a new QueryClient instance
const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <WorkspaceProvider>
            <Routes>
              <Route path="/" element={<ProtectedRoute><Index /></ProtectedRoute>} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/account" element={<ProtectedRoute><AccountSettings /></ProtectedRoute>} />
              <Route path="/add-product" element={<ProtectedRoute><AddProduct /></ProtectedRoute>} />
              <Route path="/product/:id" element={<ProtectedRoute><ProductDetails /></ProtectedRoute>} />
              <Route path="/edit-product/:id" element={<ProtectedRoute><EditProduct /></ProtectedRoute>} />
              {/* Shared Portal Homepage */}
              <Route path="/shared" element={<SharedPortalHome />} />
              <Route path="/shared/product/:id" element={<SharedProduct />} />
              <Route path="/shared/collection" element={<SharedCollections />} />
              <Route path="/shared/collection/:id" element={<SharedCollection />} />
              <Route path="/shared/products" element={<SharedProducts />} />
              <Route path="/quotations" element={<ProtectedRoute><Quotations /></ProtectedRoute>} />
              <Route path="/collections" element={<ProtectedRoute><Collections /></ProtectedRoute>} />
              <Route path="/collections/new" element={<ProtectedRoute><NewCollection /></ProtectedRoute>} />
              <Route path="/collections/:id" element={<ProtectedRoute><CollectionDetails /></ProtectedRoute>} />
              <Route path="/collections/:id/edit" element={<ProtectedRoute><EditCollection /></ProtectedRoute>} />
              <Route path="/customers" element={<ProtectedRoute><CustomersList /></ProtectedRoute>} />
              <Route path="/customers/new" element={<ProtectedRoute><CustomerCreate /></ProtectedRoute>} />
              <Route path="/customers/:id" element={<ProtectedRoute><CustomerProfile /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
              <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </WorkspaceProvider>
        </TooltipProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
