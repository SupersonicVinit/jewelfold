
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

export type FilterValue<T> = T | 'all-categories' | 'all-materials' | 'all-karats';

export type ProductFiltersType = {
  category?: FilterValue<ProductCategory>;
  material?: FilterValue<Material>;
  karat?: FilterValue<Karat>;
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
    <div className="mb-6 border rounded-lg p-4">
      <Collapsible
        open={isOpen}
        onOpenChange={setIsOpen}
        className="space-y-2"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-muted-foreground" />
            <h3 className="text-lg font-medium">Filters</h3>
            {activeFilterCount > 0 && (
              <Badge variant="secondary">{activeFilterCount}</Badge>
            )}
          </div>
          
          <div className="flex gap-2">
            {activeFilterCount > 0 && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={onResetFilters}
              >
                Reset
              </Button>
            )}
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm">
                {isOpen ? 'Hide' : 'Show'} Filters
              </Button>
            </CollapsibleTrigger>
          </div>
        </div>

        <CollapsibleContent className="space-y-4 pt-4">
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
    </div>
  );
};

export default ProductFilters;
