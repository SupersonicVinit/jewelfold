
import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getProducts } from "@/services/productService";
import { groupProductsByCategory, groupProductsByWeightRange } from "@/utils/productAnalytics";
import ProductFilters from "./ProductFilters";
import ProductCategoryChart from "./ProductCategoryChart";
import ProductWeightChart from "./ProductWeightChart";

const ProductsAnalytics = () => {
  const {
    data: products = [],
    isLoading,
    error
  } = useQuery({
    queryKey: ["products"],
    queryFn: () => getProducts()
  });

  // FILTER STATE
  const [selectedMaterial, setSelectedMaterial] = React.useState<string | "">("");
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
  const activeFilters = [selectedMaterial, selectedCategory, selectedKarat, selectedStatus, selectedGemstone].filter(Boolean).length;

  const handleResetFilters = () => {
    setSelectedMaterial("");
    setSelectedCategory("");
    setSelectedKarat("");
    setSelectedStatus("");
    setSelectedGemstone("");
  };

  if (isLoading) {
    return <div className="text-muted-foreground py-8">Loading analytics...</div>;
  }

  if (error) {
    return <div className="text-destructive py-8">Error loading analytics.</div>;
  }

  return (
    <div>
      <ProductFilters
        selectedMaterial={selectedMaterial}
        selectedCategory={selectedCategory}
        selectedKarat={selectedKarat}
        selectedStatus={selectedStatus}
        selectedGemstone={selectedGemstone}
        onMaterialChange={setSelectedMaterial}
        onCategoryChange={setSelectedCategory}
        onKaratChange={setSelectedKarat}
        onStatusChange={setSelectedStatus}
        onGemstoneChanage={setSelectedGemstone}
        onResetFilters={handleResetFilters}
        activeFiltersCount={activeFilters}
      />
      
      <ProductCategoryChart data={productCategoryData} />
      <ProductWeightChart data={productWeightRangeData} />
    </div>
  );
};

export default ProductsAnalytics;
