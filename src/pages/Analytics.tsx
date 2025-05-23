import React from "react";
import Layout from "@/components/Layout";
import { BarChart2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getProducts } from "@/services/productService";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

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

// List for select options
const materials = ["gold", "silver", "platinum", "imitation"];
const categories = [
  "ring", "necklace", "bracelet", "earring", 
  "pendant", "anklet", "brooch", "watch", "other"
];
const karats = ["10K", "14K", "18K", "22K", "24K", "N/A"];
const statuses = ["active", "inactive"];

// Helper to group products by category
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

// Define weight ranges for analytics
const WEIGHT_RANGES = [
  { label: '<1g', min: 0, max: 1 },
  { label: '1-5g', min: 1, max: 5 },
  { label: '5-10g', min: 5, max: 10 },
  { label: '10-20g', min: 10, max: 20 },
  { label: '20-50g', min: 20, max: 50 },
  { label: '50g+', min: 50, max: Infinity },
];

// Helper to parse product weight string to number (if possible)
function parseWeight(weightStr: string): number | null {
  if (!weightStr) return null;
  const num = parseFloat(weightStr.replace(/[^\d.]/g, ""));
  return isNaN(num) ? null : num;
}

// Group products by weight ranges
function groupProductsByWeightRange(products: Array<{ weight: string }>) {
  const counts: Record<string, number> = {};
  products.forEach(product => {
    const weightNum = parseWeight(product.weight);
    let matchedRange = "Unknown";
    if (weightNum !== null) {
      for (const range of WEIGHT_RANGES) {
        if (weightNum >= range.min && weightNum < range.max) {
          matchedRange = range.label;
          break;
        }
      }
    }
    counts[matchedRange] = (counts[matchedRange] || 0) + 1;
  });
  // Ensure all ranges are present for chart stability
  return WEIGHT_RANGES.map(range => ({
    range: range.label,
    count: counts[range.label] || 0,
  })).concat(counts["Unknown"] ? [{ range: "Unknown", count: counts["Unknown"] }] : []);
}

const Analytics = () => {
  const { data: products = [], isLoading, error } = useQuery({
    queryKey: ["products"],
    queryFn: () => getProducts(),
  });

  // FILTER STATE
  const [selectedMaterial, setSelectedMaterial] = React.useState<string | "">( "");
  const [selectedCategory, setSelectedCategory] = React.useState<string | "">("");
  const [selectedKarat, setSelectedKarat] = React.useState<string | "">("");
  const [selectedStatus, setSelectedStatus] = React.useState<string | "">("");
  const [selectedGemstone, setSelectedGemstone] = React.useState<string | "">(""); // "yes", "no" or ""

  // Filter logic
  const filteredProducts = React.useMemo(() => {
    return products.filter((product: any) => {
      if (selectedMaterial && product.material !== selectedMaterial) return false;
      if (selectedCategory && product.category !== selectedCategory) return false;
      if (selectedKarat && product.karat !== selectedKarat) return false;
      if (selectedStatus && product.status !== selectedStatus) return false;
      if (selectedGemstone === "yes" && (!Array.isArray(product.gemstones) || product.gemstones.length === 0)) return false;
      if (selectedGemstone === "no" && Array.isArray(product.gemstones) && product.gemstones.length > 0) return false;
      return true;
    });
  }, [products, selectedMaterial, selectedCategory, selectedKarat, selectedStatus, selectedGemstone]);

  // analytics from filtered products
  const productCategoryData = React.useMemo(() => {
    return groupProductsByCategory(filteredProducts);
  }, [filteredProducts]);

  const productWeightRangeData = React.useMemo(() => {
    return groupProductsByWeightRange(filteredProducts);
  }, [filteredProducts]);

  // Count how many active filters
  const activeFilters = [
    selectedMaterial,
    selectedCategory,
    selectedKarat,
    selectedStatus,
    selectedGemstone
  ].filter(Boolean).length;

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
            {/* FILTERS */}
            <div className="mb-8 border bg-muted rounded-lg p-4 text-left">
              <div className="flex flex-wrap gap-4 items-end">
                {/* Material */}
                <div>
                  <label className="block mb-1 text-sm font-medium">Metal Type</label>
                  <Select value={selectedMaterial} onValueChange={(v) => setSelectedMaterial(v === "all" ? "" : v)}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      {materials.map((mat) => (
                        <SelectItem key={mat} value={mat}>{mat.charAt(0).toUpperCase() + mat.slice(1)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {/* Category */}
                <div>
                  <label className="block mb-1 text-sm font-medium">Category</label>
                  <Select value={selectedCategory} onValueChange={(v) => setSelectedCategory(v === "all" ? "" : v)}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {/* Karat */}
                <div>
                  <label className="block mb-1 text-sm font-medium">Karat</label>
                  <Select value={selectedKarat} onValueChange={(v) => setSelectedKarat(v === "all" ? "" : v)}>
                    <SelectTrigger className="w-24">
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      {karats.map((kar) => (
                        <SelectItem key={kar} value={kar}>{kar}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {/* Status */}
                <div>
                  <label className="block mb-1 text-sm font-medium">Status</label>
                  <Select value={selectedStatus} onValueChange={(v) => setSelectedStatus(v === "all" ? "" : v)}>
                    <SelectTrigger className="w-28">
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      {statuses.map((stat) => (
                        <SelectItem key={stat} value={stat}>{stat.charAt(0).toUpperCase() + stat.slice(1)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {/* Gemstone */}
                <div>
                  <label className="block mb-1 text-sm font-medium">Gemstone</label>
                  <Select value={selectedGemstone} onValueChange={(v) => setSelectedGemstone(v === "all" ? "" : v)}>
                    <SelectTrigger className="w-28">
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="yes">Yes</SelectItem>
                      <SelectItem value="no">No</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {activeFilters > 0 && (
                  <Badge variant="secondary" className="ml-3 cursor-pointer" onClick={() => {
                    setSelectedMaterial("");
                    setSelectedCategory("");
                    setSelectedKarat("");
                    setSelectedStatus("");
                    setSelectedGemstone("");
                  }}>
                    Reset Filters ({activeFilters})
                  </Badge>
                )}
              </div>
            </div>
            {/* CHARTS SECTION */}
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
                    <div className="w-full bg-muted rounded-lg p-4 mb-10">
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
                    <h3 className="text-lg font-semibold mb-2">Products per Weight Range</h3>
                    <div className="w-full bg-muted rounded-lg p-4">
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={productWeightRangeData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="range" />
                          <YAxis allowDecimals={false} />
                          <Tooltip />
                          <Bar dataKey="count" fill="#1a237e" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
                {/* Other analytics sections can go here */}
              </div>
            )}
          </TabsContent>
          {/* VIEWERS TAB */}
          <TabsContent value="viewers">
            <div className="border bg-muted rounded-lg p-8 text-center min-h-[250px] flex flex-col items-center justify-center">
              <span className="text-lg font-semibold mb-2">Viewers Analytics</span>
              <span className="text-muted-foreground">Coming soon.</span>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default Analytics;
