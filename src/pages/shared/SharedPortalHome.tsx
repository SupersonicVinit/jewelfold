import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getProducts } from "@/services/productService";
import { getCollections } from "@/services/collectionService";
import { SHARED_WORKSPACE_ID } from "@/constants/sharedWorkspaceId";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Eye, ArrowRight, Building } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SharedPortalAccessGate } from "@/components/shared/SharedPortalAccessGate";
import WatermarkOverlay from "@/components/WatermarkOverlay";
import { usePrintScreenDetection } from '@/hooks/usePrintScreenDetection';

const SharedPortalHome: React.FC = () => {
  const navigate = useNavigate();
  // State for workspace info loaded from Supabase
  const [workspaceInfo, setWorkspaceInfo] = useState<{ name: string, description?: string } | null>(null);
  const [loadingWorkspace, setLoadingWorkspace] = useState(true);

  // Fetch workspace info from Supabase
  useEffect(() => {
    const fetchWorkspaceInfo = async () => {
      setLoadingWorkspace(true);
      const { data, error } = await supabase
        .from("workspaces")
        .select("name, description")
        .eq("id", SHARED_WORKSPACE_ID)
        .maybeSingle(); // safer than .single(), allows for no rows returned
      console.log("Workspace info returned from Supabase:", { data, error, id: SHARED_WORKSPACE_ID });
      if (error || !data) {
        setWorkspaceInfo({ name: "Vinit Jewellers" });
      } else {
        setWorkspaceInfo({
          name: data.name,
          description: data.description,
        });
      }
      setLoadingWorkspace(false);
    };
    fetchWorkspaceInfo();
  }, []);

  // Ensure we always use the shared workspace for all shared portal content!
  useEffect(() => {
    if (localStorage.getItem('currentWorkspaceId') !== SHARED_WORKSPACE_ID) {
      localStorage.setItem('currentWorkspaceId', SHARED_WORKSPACE_ID);
    }
  }, []);

  // Query for products
  const { data: products, isLoading: loadingProducts } = useQuery({
    queryKey: ["shared-products", SHARED_WORKSPACE_ID],
    queryFn: () => getProducts(SHARED_WORKSPACE_ID),
  });

  // Query for collections
  const { data: collections, isLoading: loadingCollections } = useQuery({
    queryKey: ["shared-collections", SHARED_WORKSPACE_ID],
    queryFn: () => getCollections(SHARED_WORKSPACE_ID),
  });

  // Format price helper
  const formatPrice = (price?: number) => {
    if (price === undefined) return "";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

  // Capitalize helper
  const capitalize = (str?: string): string => {
    if (!str) return "N/A";
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  // Filter only active products
  const activeProducts = products?.filter((p) => p.status === "active") || [];
  const hasLoaded = !loadingProducts && !loadingCollections && !loadingWorkspace;

  usePrintScreenDetection({ blurPage: true });

  return (
    <SharedPortalAccessGate>
      <div className="relative">
        <WatermarkOverlay />
        {/* Workspace Header */}
        <div className="bg-gray-50 border-b py-6 px-4 md:px-8 mb-8">
          <div className="flex items-center gap-4">
            <div className="rounded-full bg-gold/90 h-12 w-12 flex items-center justify-center">
              <Building className="text-white" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-navy-dark">
                {loadingWorkspace
                  ? <span className="animate-pulse text-muted-foreground">Loading workspace...</span>
                  : workspaceInfo?.name || "Shared Workspace"}
              </h1>
              {workspaceInfo?.description && (
                <p className="text-muted-foreground text-sm">{workspaceInfo.description}</p>
              )}
            </div>
          </div>
        </div>
        {/* Products Section */}
        <section className="max-w-6xl mx-auto px-4 md:px-6 mb-12">
          <h2 className="text-xl font-serif mb-4">Products</h2>
          {loadingProducts ? (
            <div className="flex justify-center items-center h-32">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="ml-2">Loading products...</span>
            </div>
          ) : activeProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {activeProducts.map((product) => (
                <Card key={product.id} className="overflow-hidden hover:shadow-md transition-shadow">
                  <div className="aspect-square relative overflow-hidden">
                    {product.images.length > 0 ? (
                      <img
                        src={product.images[0].url}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center">
                        No image
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold line-clamp-1 mb-1">{product.name}</h3>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      {product.material && (
                        <Badge variant="outline">{capitalize(product.material)}</Badge>
                      )}
                      {product.karat && <Badge variant="outline">{product.karat}</Badge>}
                    </div>
                    <div className="flex justify-between items-center mt-4">
                      <div className="font-medium text-gold">
                        {product.priceOnRequest
                          ? "Price on Request"
                          : formatPrice(product.price)}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1"
                        onClick={() => navigate(`/shared/product/${product.id}`)}
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 border rounded-lg">
              <p className="text-muted-foreground">
                No active products available at the moment.
              </p>
            </div>
          )}
        </section>
        {/* Collections Section */}
        <section className="max-w-6xl mx-auto px-4 md:px-6">
          <h2 className="text-xl font-serif mb-4">Collections</h2>
          {loadingCollections ? (
            <div className="flex justify-center items-center h-32">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="ml-2">Loading collections...</span>
            </div>
          ) : collections && collections.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {collections.map((collection) => (
                <Card
                  key={collection.id}
                  className="overflow-hidden cursor-pointer transition-all hover:shadow-md"
                  onClick={() => navigate(`/shared/collection/${collection.id}`)}
                >
                  <div className="relative h-48">
                    {collection.cover_image_url ? (
                      <img
                        src={collection.cover_image_url}
                        alt={collection.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center">
                        <span className="text-muted-foreground">No Cover Image</span>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-medium mb-1">{collection.name}</h3>
                    {collection.description && (
                      <p className="text-muted-foreground text-sm line-clamp-2">
                        {collection.description}
                      </p>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1 mt-4"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/shared/collection/${collection.id}`);
                      }}
                    >
                      View Collection
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 border rounded-lg">
              <p className="text-muted-foreground">No collections available.</p>
            </div>
          )}
        </section>
      </div>
    </SharedPortalAccessGate>
  );
};

export default SharedPortalHome;
