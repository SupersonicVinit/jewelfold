
export type Material = 'gold' | 'silver' | 'platinum' | 'imitation';
export type Karat = '10K' | '14K' | '18K' | '22K' | '24K' | 'N/A';
export type ProductStatus = 'active' | 'inactive';
export type ProductCategory = 'ring' | 'necklace' | 'bracelet' | 'earring' | 'pendant' | 'anklet' | 'brooch' | 'watch' | 'other';

export interface Gemstone {
  name: string;
  quantity?: number;
  weight?: string;
  quality?: string;
}

export interface ProductImage {
  url: string;
  file?: File;
  id: string;
}

export interface Certificate {
  name: string;
  file?: File;
  url?: string;
  id: string;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  price?: number;
  priceOnRequest: boolean;
  material: Material;
  weight: string;
  karat: Karat;
  category: ProductCategory;
  gemstones: Gemstone[];
  certificates: Certificate[];
  images: ProductImage[];
  status: ProductStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductFormData {
  name: string;
  description: string;
  price?: number;
  priceOnRequest: boolean;
  material: Material;
  weight: string;
  karat: Karat;
  category: ProductCategory;
  gemstones: Gemstone[];
  certificates: Certificate[];
  images: ProductImage[];
  status: ProductStatus;
}
