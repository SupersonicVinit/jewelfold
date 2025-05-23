
import React from "react";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { materials, categories, karats, statuses } from "@/utils/productAnalytics";

interface ProductFiltersProps {
  selectedMaterial: string;
  selectedCategory: string;
  selectedKarat: string;
  selectedStatus: string;
  selectedGemstone: string;
  onMaterialChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onKaratChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onGemstoneChanage: (value: string) => void;
  onResetFilters: () => void;
  activeFiltersCount: number;
}

const ProductFilters = ({
  selectedMaterial,
  selectedCategory,
  selectedKarat,
  selectedStatus,
  selectedGemstone,
  onMaterialChange,
  onCategoryChange,
  onKaratChange,
  onStatusChange,
  onGemstoneChanage,
  onResetFilters,
  activeFiltersCount
}: ProductFiltersProps) => {
  return (
    <div className="mb-8 border bg-muted rounded-lg p-4 text-left">
      <div className="flex flex-wrap gap-4 items-end">
        {/* Material */}
        <div>
          <label className="block mb-1 text-sm font-medium">Metal Type</label>
          <Select value={selectedMaterial} onValueChange={v => onMaterialChange(v === "all" ? "" : v)}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {materials.map(mat => <SelectItem key={mat} value={mat}>{mat.charAt(0).toUpperCase() + mat.slice(1)}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        
        {/* Category */}
        <div>
          <label className="block mb-1 text-sm font-medium">Category</label>
          <Select value={selectedCategory} onValueChange={v => onCategoryChange(v === "all" ? "" : v)}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {categories.map(cat => <SelectItem key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        
        {/* Karat */}
        <div>
          <label className="block mb-1 text-sm font-medium">Karat</label>
          <Select value={selectedKarat} onValueChange={v => onKaratChange(v === "all" ? "" : v)}>
            <SelectTrigger className="w-24">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {karats.map(kar => <SelectItem key={kar} value={kar}>{kar}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        
        {/* Status */}
        <div>
          <label className="block mb-1 text-sm font-medium">Status</label>
          <Select value={selectedStatus} onValueChange={v => onStatusChange(v === "all" ? "" : v)}>
            <SelectTrigger className="w-28">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {statuses.map(stat => <SelectItem key={stat} value={stat}>{stat.charAt(0).toUpperCase() + stat.slice(1)}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        
        {/* Gemstone */}
        <div>
          <label className="block mb-1 text-sm font-medium">Gemstone</label>
          <Select value={selectedGemstone} onValueChange={v => onGemstoneChanage(v === "all" ? "" : v)}>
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
        
        {activeFiltersCount > 0 && (
          <Badge 
            variant="secondary" 
            className="ml-3 cursor-pointer" 
            onClick={onResetFilters}
          >
            Reset Filters ({activeFiltersCount})
          </Badge>
        )}
      </div>
    </div>
  );
};

export default ProductFilters;
