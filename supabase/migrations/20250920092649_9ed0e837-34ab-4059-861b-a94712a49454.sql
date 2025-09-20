-- Remove overly permissive policies from product_images table
DROP POLICY IF EXISTS "Allow all product image operations" ON public.product_images;
DROP POLICY IF EXISTS "Allow public read access to product images" ON public.product_images;

-- Remove overly permissive policies from product_certificates table  
DROP POLICY IF EXISTS "Allow all product certificate operations" ON public.product_certificates;
DROP POLICY IF EXISTS "Allow public read access to product certificates" ON public.product_certificates;

-- Remove overly permissive policies from product_gemstones table
DROP POLICY IF EXISTS "Allow all product gemstone operations" ON public.product_gemstones;
DROP POLICY IF EXISTS "Allow public read access to product gemstones" ON public.product_gemstones;

-- Add policy to allow public read access to product images only for products in the shared workspace
CREATE POLICY "Anyone can select product images in the shared workspace" 
ON public.product_images 
FOR SELECT 
USING (product_id IN (
  SELECT id FROM public.products 
  WHERE workspace_id = '0a69b8f2-7e23-453a-880d-450493639792'::uuid
));

-- Add policy to allow public read access to product certificates only for products in the shared workspace
CREATE POLICY "Anyone can select product certificates in the shared workspace" 
ON public.product_certificates 
FOR SELECT 
USING (product_id IN (
  SELECT id FROM public.products 
  WHERE workspace_id = '0a69b8f2-7e23-453a-880d-450493639792'::uuid
));

-- Add policy to allow public read access to product gemstones only for products in the shared workspace
CREATE POLICY "Anyone can select product gemstones in the shared workspace" 
ON public.product_gemstones 
FOR SELECT 
USING (product_id IN (
  SELECT id FROM public.products 
  WHERE workspace_id = '0a69b8f2-7e23-453a-880d-450493639792'::uuid
));

-- Fix database function security issues
CREATE OR REPLACE FUNCTION public.update_timestamp()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.create_default_workspace()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  workspace_id UUID;
BEGIN
  -- Create a default workspace for the new user
  INSERT INTO public.workspaces (name, owner_id)
  VALUES ('My Workspace', NEW.id)
  RETURNING id INTO workspace_id;
  
  -- Add the user as a member of their own workspace
  INSERT INTO public.workspace_members (workspace_id, user_id, role)
  VALUES (workspace_id, NEW.id, 'owner');
  
  RETURN NEW;
END;
$function$;