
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

// Create a new QueryClient instance
const queryClient = new QueryClient();

const App = () => {
  return (
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/add-product" element={<AddProduct />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/edit-product/:id" element={<EditProduct />} />
              <Route path="/shared/product/:id" element={<SharedProduct />} />
              <Route path="/shared/collection" element={<SharedCollections />} />
              <Route path="/shared/collection/:id" element={<SharedCollection />} />
              <Route path="/quotations" element={<Quotations />} />
              <Route path="/collections" element={<Collections />} />
              <Route path="/collections/new" element={<NewCollection />} />
              <Route path="/collections/:id" element={<CollectionDetails />} />
              <Route path="/collections/:id/edit" element={<EditCollection />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </React.StrictMode>
  );
};

export default App;
