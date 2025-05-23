
import React from "react";
import Layout from "@/components/Layout";
import { BarChart2 } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import ViewerAnalytics from "@/components/ViewerAnalytics";
import ProductsAnalytics from "@/components/analytics/ProductsAnalytics";

const Analytics = () => {
  return (
    <Layout>
      <div className="max-w-3xl mx-auto mt-10 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <BarChart2 className="text-gold" size={28} />
          <h1 className="text-2xl font-serif font-bold">Analytics</h1>
        </div>
        
        {/* Subsection Tabs */}
        <Tabs defaultValue="products" className="w-full text-left">
          <TabsList className="mb-6">
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="viewers">Viewers</TabsTrigger>
          </TabsList>
          
          {/* PRODUCTS TAB */}
          <TabsContent value="products">
            <ProductsAnalytics />
          </TabsContent>
          
          {/* VIEWERS TAB */}
          <TabsContent value="viewers">
            <ViewerAnalytics />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default Analytics;
