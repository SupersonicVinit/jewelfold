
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
import Layout from "./components/Layout";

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
              {/* All routes that should include navigation/sidebar/layout go inside this wrapper */}
              <Route
                element={
                  <ProtectedRoute>
                    <Layout>
                      {/* The nested routes will go here */}
                      <Routes>
                        <Route path="/" element={<Index />} />
                        <Route path="/account" element={<AccountSettings />} />
                        <Route path="/add-product" element={<AddProduct />} />
                        <Route path="/product/:id" element={<ProductDetails />} />
                        <Route path="/edit-product/:id" element={<EditProduct />} />
                        <Route path="/quotations" element={<Quotations />} />
                        <Route path="/collections" element={<Collections />} />
                        <Route path="/collections/new" element={<NewCollection />} />
                        <Route path="/collections/:id" element={<CollectionDetails />} />
                        <Route path="/collections/:id/edit" element={<EditCollection />} />
                        <Route path="/customers" element={<CustomersList />} />
                        <Route path="/customers/new" element={<CustomerCreate />} />
                        <Route path="/customers/:id" element={<CustomerProfile />} />
                      </Routes>
                    </Layout>
                  </ProtectedRoute>
                }
              >
                {/* This "dummy" route is to place children in the above layout. No path, children only. */}
              </Route>
              {/* Auth & shared portal routes OUTSIDE layout */}
              <Route path="/auth" element={<Auth />} />
              <Route path="/shared" element={<SharedPortalHome />} />
              <Route path="/shared/product/:id" element={<SharedProduct />} />
              <Route path="/shared/collection" element={<SharedCollections />} />
              <Route path="/shared/collection/:id" element={<SharedCollection />} />
              <Route path="/shared/products" element={<SharedProducts />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </WorkspaceProvider>
        </TooltipProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;

