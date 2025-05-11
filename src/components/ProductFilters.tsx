
import React from 'react';
import { Filter } from 'lucide-react';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { 
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { ProductCategory, Material, Karat } from '@/types/product';
import { Badge } from './ui/badge';

// List of all available categories
const categories: ProductCategory[] = [
  'ring', 'necklace', 'bracelet', 'earring', 
  'pendant', 'anklet', 'brooch', 'watch', 'other'
];

// List of all available materials
const materials: Material[] = [
  'gold', 'silver', 'platinum', 'imitation'
];

// List of all available karats
const karats: Karat[] = [
  '10K', '14K', '18K', '22K', '24K', 'N/A'
];

export type ProductFiltersType = {
  category?: ProductCategory;
  material?: Material;
  karat?: Karat;
  priceRange?: [number | undefined, number | undefined];
};

interface ProductFiltersProps {
  filters: ProductFiltersType;
  onFilterChange: (filters: ProductFiltersType) => void;
  onResetFilters: () => void;
  activeFilterCount: number;
}

const ProductFilters = ({ 
  filters, 
  onFilterChange, 
  onResetFilters,
  activeFilterCount
}: ProductFiltersProps) => {
  const [isOpen, setIsOpen] = React.useState(false);

  // Helper to update a single filter
  const updateFilter = (key: keyof ProductFiltersType, value: any) => {
    onFilterChange({ ...filters, [key]: value });
  };

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className="w-full"
    >
      <CollapsibleTrigger asChild>
        <Button 
          variant="outline" 
          size="icon" 
          className="relative"
        >
          <Filter size={18} />
          {activeFilterCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-2 -right-2 w-5 h-5 flex items-center justify-center p-0 text-xs"
            >
              {activeFilterCount}
            </Badge>
          )}
          <span className="sr-only">Toggle filters</span>
        </Button>
      </CollapsibleTrigger>

      <CollapsibleContent className="mt-4 border rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-muted-foreground" />
            <h3 className="text-lg font-medium">Filters</h3>
          </div>
          
          {activeFilterCount > 0 && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onResetFilters}
            >
              Reset
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Category filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Category</label>
            <Select
              value={filters.category || "all-categories"}
              onValueChange={(value) => updateFilter('category', value === "all-categories" ? undefined : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-categories">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Material filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Material</label>
            <Select
              value={filters.material || "all-materials"}
              onValueChange={(value) => updateFilter('material', value === "all-materials" ? undefined : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Materials" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-materials">All Materials</SelectItem>
                {materials.map((material) => (
                  <SelectItem key={material} value={material}>
                    {material.charAt(0).toUpperCase() + material.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Karat filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Karat</label>
            <Select
              value={filters.karat || "all-karats"}
              onValueChange={(value) => updateFilter('karat', value === "all-karats" ? undefined : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Karats" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-karats">All Karats</SelectItem>
                {karats.map((karat) => (
                  <SelectItem key={karat} value={karat}>
                    {karat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

export default ProductFilters;
