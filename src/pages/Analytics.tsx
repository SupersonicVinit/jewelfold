import React from "react";
import Layout from "@/components/Layout";
import { BarChart2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getProducts } from "@/services/productService";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const PRODUCTS_CATEGORY_LABELS: Record<string, string> = {
  ring: "Ring",
  necklace: "Necklace",
  bracelet: "Bracelet",
  earring: "Earring",
  pendant: "Pendant",
  anklet: "Anklet",
  brooch: "Brooch",
  watch: "Watch",
  other: "Other",
};

function groupProductsByCategory(products: Array<{ category: string }>) {
  const counts: Record<string, number> = {};
  products.forEach(product => {
    const key = product.category || "other";
    counts[key] = (counts[key] || 0) + 1;
  });
  return Object.entries(counts).map(([key, value]) => ({
    category: PRODUCTS_CATEGORY_LABELS[key] || key,
    count: value,
  }));
}

const Analytics = () => {
  const { data: products = [], isLoading, error } = useQuery({
    queryKey: ["products"],
    queryFn: () => getProducts(),
  });

  const productCategoryData = React.useMemo(() => {
    return groupProductsByCategory(products);
  }, [products]);

  return (
    <Layout>
      <div className="max-w-3xl mx-auto mt-10 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <BarChart2 className="text-gold" size={28} />
          <h1 className="text-2xl font-serif font-bold">Analytics</h1>
        </div>
        {isLoading ? (
          <div className="text-muted-foreground py-8">Loading analytics...</div>
        ) : error ? (
          <div className="text-destructive py-8">Error loading analytics.</div>
        ) : (
          <div>
            <div className="mb-10 text-left">
              <h2 className="text-xl font-semibold mb-6">Products</h2>
              <div>
                <h3 className="text-lg font-semibold mb-2">Products per Category</h3>
                <div className="w-full bg-muted rounded-lg p-4">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={productCategoryData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="category" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#be9b52" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
            {/* Other analytics sections can go here */}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Analytics;
