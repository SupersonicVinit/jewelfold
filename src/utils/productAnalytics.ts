
// Constants for product analytics
export const materials = ["gold", "silver", "platinum", "imitation"];
export const categories = ["ring", "necklace", "bracelet", "earring", "pendant", "anklet", "brooch", "watch", "other"];
export const karats = ["10K", "14K", "18K", "22K", "24K", "N/A"];
export const statuses = ["active", "inactive"];

// Category labels mapping
export const PRODUCTS_CATEGORY_LABELS: Record<string, string> = {
  ring: "Ring",
  necklace: "Necklace", 
  bracelet: "Bracelet",
  earring: "Earring",
  pendant: "Pendant",
  anklet: "Anklet",
  brooch: "Brooch",
  watch: "Watch",
  other: "Other"
};

// Define weight ranges for analytics
export const WEIGHT_RANGES = [{
  label: '<1g',
  min: 0,
  max: 1
}, {
  label: '1-5g',
  min: 1,
  max: 5
}, {
  label: '5-10g',
  min: 5,
  max: 10
}, {
  label: '10-20g',
  min: 10,
  max: 20
}, {
  label: '20-50g',
  min: 20,
  max: 50
}, {
  label: '50g+',
  min: 50,
  max: Infinity
}];

// Helper to group products by category
export function groupProductsByCategory(products: Array<{
  category: string;
}>) {
  const counts: Record<string, number> = {};
  products.forEach(product => {
    const key = product.category || "other";
    counts[key] = (counts[key] || 0) + 1;
  });
  return Object.entries(counts).map(([key, value]) => ({
    category: PRODUCTS_CATEGORY_LABELS[key] || key,
    count: value
  }));
}

// Helper to parse product weight string to number (if possible)
export function parseWeight(weightStr: string): number | null {
  if (!weightStr) return null;
  const num = parseFloat(weightStr.replace(/[^\d.]/g, ""));
  return isNaN(num) ? null : num;
}

// Group products by weight ranges
export function groupProductsByWeightRange(products: Array<{
  weight: string;
}>) {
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
    count: counts[range.label] || 0
  })).concat(counts["Unknown"] ? [{
    range: "Unknown",
    count: counts["Unknown"]
  }] : []);
}
