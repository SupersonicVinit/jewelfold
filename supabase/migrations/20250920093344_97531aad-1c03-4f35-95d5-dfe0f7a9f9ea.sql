-- Remove overly permissive policies from products table that expose all business data
DROP POLICY IF EXISTS "Allow all product operations" ON public.products;
DROP POLICY IF EXISTS "Allow public read access to products" ON public.products;

-- Add policy to allow public read access only to products in the shared workspace
CREATE POLICY "Anyone can select products in the shared workspace" 
ON public.products 
FOR SELECT 
USING (workspace_id = '0a69b8f2-7e23-453a-880d-450493639792'::uuid);