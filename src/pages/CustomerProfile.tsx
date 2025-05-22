
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useWorkspaceContext } from "@/context/WorkspaceProvider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Customer {
  id: string;
  name: string;
  mobile?: string;
  email?: string;
}

interface JewellerySale {
  id: string;
  sale_date: string;
  amount: number;
  notes?: string;
}

interface PurchasedItem {
  id: string;
  name: string;
  price?: number;
  quantity?: number;
  description?: string;
}

interface ActivityLog {
  id: string;
  activity_type: string;
  description?: string;
  created_at: string;
}

// New: ProductView type for analytics tab
interface ProductView {
  id: string;
  viewed_at: string;
  product_id: string;
  product_name?: string;
}

export default function CustomerProfile() {
  const { id } = useParams();
  const { currentWorkspace } = useWorkspaceContext();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [sales, setSales] = useState<JewellerySale[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [activeTab, setActiveTab] = useState("info");
  const [selectedSale, setSelectedSale] = useState<JewellerySale | null>(null);
  const [items, setItems] = useState<PurchasedItem[]>([]);

  // New: state for product views (analytics)
  const [productViews, setProductViews] = useState<ProductView[]>([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  // Fetch customer details
  useEffect(() => {
    async function fetchCustomer() {
      if (!id || !currentWorkspace) return;
      setLoading(true);
      const { data } = await supabase
        .from("customers")
        .select("*")
        .eq("workspace_id", currentWorkspace.id)
        .eq("id", id)
        .maybeSingle();
      setCustomer(data);
      setLoading(false);
    }
    fetchCustomer();
  }, [id, currentWorkspace]);

  // Fetch jewellery sales for this customer
  useEffect(() => {
    async function fetchSales() {
      if (!id || !currentWorkspace) return;
      const { data } = await supabase
        .from("jewellery_sales")
        .select("*")
        .eq("workspace_id", currentWorkspace.id)
        .eq("customer_id", id)
        .order("sale_date", { ascending: false });
      setSales(data || []);
    }
    fetchSales();
  }, [id, currentWorkspace]);

  // Fetch activity logs for this customer
  useEffect(() => {
    async function fetchLogs() {
      if (!id || !currentWorkspace) return;
      const { data } = await supabase
        .from("customer_activity_logs")
        .select("*")
        .eq("workspace_id", currentWorkspace.id)
        .eq("customer_id", id)
        .order("created_at", { ascending: false });
      setActivityLogs(data || []);
    }
    fetchLogs();
  }, [id, currentWorkspace]);

  // Fetch purchased items for a specific sale
  const handleSelectSale = async (sale: JewellerySale) => {
    setSelectedSale(sale);
    const { data } = await supabase
      .from("purchased_items")
      .select("*")
      .eq("sale_id", sale.id)
      .order("created_at", { ascending: true });
    setItems(data || []);
    setActiveTab("items");
  };

  // Fetch product views for analytics tab
  useEffect(() => {
    async function fetchProductViews() {
      if (!id || !currentWorkspace) return;
      setAnalyticsLoading(true);
      // join customer_product_views with products table to get product name
      const { data, error } = await supabase
        .from("customer_product_views")
        .select("id, viewed_at, product_id, products(name)")
        .eq("customer_id", id)
        .eq("workspace_id", currentWorkspace.id)
        .order("viewed_at", { ascending: false });
      if (error) {
        setProductViews([]);
      } else {
        setProductViews(
          (data || []).map((v: any) => ({
            id: v.id,
            viewed_at: v.viewed_at,
            product_id: v.product_id,
            product_name: v.products?.name ?? "(Unknown Product)",
          }))
        );
      }
      setAnalyticsLoading(false);
    }
    if (activeTab === "analytics") {
      fetchProductViews();
    }
  }, [id, currentWorkspace, activeTab]);

  if (loading) return <div>Loading…</div>;
  if (!customer) {
    return (
      <div>
        <div className="text-xl font-bold mb-4">Customer Not Found</div>
        <Link to="/customers">
          <Button variant="outline">Back to Customers</Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">{customer.name}</h1>
      <Tabs defaultValue="info" value={activeTab} onValueChange={setActiveTab} className="mb-4">
        <TabsList>
          <TabsTrigger value="info">Info</TabsTrigger>
          <TabsTrigger value="sales">Jewellery Sales</TabsTrigger>
          <TabsTrigger value="activity">Activity Logs</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          {selectedSale && <TabsTrigger value="items">Purchased Items</TabsTrigger>}
        </TabsList>

        <TabsContent value="info">
          <Card>
            <CardContent>
              <div className="mb-2"><b>Name:</b> {customer.name}</div>
              <div className="mb-2"><b>Email:</b> {customer.email || <span className="text-muted-foreground">N/A</span>}</div>
              <div><b>Mobile:</b> {customer.mobile || <span className="text-muted-foreground">N/A</span>}</div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sales">
          <Card>
            <CardContent>
              {sales.length === 0 ? (
                <div>No jewellery sales recorded.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm mt-2">
                    <thead>
                      <tr>
                        <th className="text-left py-1">Date</th>
                        <th className="text-left py-1">Amount</th>
                        <th className="text-left py-1">Notes</th>
                        <th className="text-left py-1"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {sales.map((sale) => (
                        <tr key={sale.id} className="border-t">
                          <td className="py-1">{sale.sale_date?.slice(0,10)}</td>
                          <td className="py-1">₹{sale.amount}</td>
                          <td className="py-1">{sale.notes || "-"}</td>
                          <td>
                            <Button size="sm" variant="outline" onClick={() => handleSelectSale(sale)}>
                              View Items
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="items">
          {selectedSale && (
            <Card>
              <CardContent>
                <div className="mb-2"><b>Sale Date:</b> {selectedSale.sale_date?.slice(0,10)}</div>
                <div className="mb-2"><b>Notes:</b> {selectedSale.notes || "-"}</div>
                <div className="mb-2"><b>Total Amount:</b> ₹{selectedSale.amount}</div>
                <div className="font-semibold mt-4 mb-2">Items Purchased:</div>
                {items.length === 0 ? (
                  <div>No items recorded for this sale.</div>
                ) : (
                  <ul className="list-disc pl-6">
                    {items.map((item) => (
                      <li key={item.id}>
                        <b>{item.name}</b> &middot; Qty: {item.quantity} &middot; ₹{item.price}
                        {item.description && <span className="ml-2 text-muted-foreground">({item.description})</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="activity">
          <Card>
            <CardContent>
              {activityLogs.length === 0 ? (
                <div>No activity logs found for this customer.</div>
              ) : (
                <ul>
                  {activityLogs.map((log) => (
                    <li key={log.id} className="mb-2">
                      <span className="font-semibold">{log.activity_type}</span>
                      <span className="mx-2 text-xs text-muted-foreground">
                        {new Date(log.created_at).toLocaleString()}
                      </span>
                      <div className="text-sm">{log.description}</div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* New: Analytics Tab */}
        <TabsContent value="analytics">
          <Card>
            <CardContent>
              <div className="mb-2 font-semibold">Products Seen By Customer</div>
              {analyticsLoading ? (
                <div>Loading…</div>
              ) : productViews.length === 0 ? (
                <div className="text-sm text-muted-foreground">No product views found for this customer.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm mt-2">
                    <thead>
                      <tr>
                        <th className="text-left py-1">Product</th>
                        <th className="text-left py-1">Viewed At</th>
                        <th className="text-left py-1"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {productViews.map((view) => (
                        <tr key={view.id} className="border-t">
                          <td className="py-1">{view.product_name}</td>
                          <td className="py-1">{new Date(view.viewed_at).toLocaleString()}</td>
                          <td>
                            <Link
                              to={`/product/${view.product_id}`}
                              target="_blank"
                              className="text-blue-600 underline"
                              onClick={e => e.stopPropagation()}
                            >View Product</Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      <Link to="/customers">
        <Button variant="outline">Back to Customers</Button>
      </Link>
    </div>
  );
}
