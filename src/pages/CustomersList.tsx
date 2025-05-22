
import React, { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useWorkspaceContext } from "@/context/WorkspaceProvider";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

export interface Customer {
  id: string;
  name: string;
  mobile?: string;
  email?: string;
}

export default function CustomersList() {
  const { currentWorkspace } = useWorkspaceContext();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCustomers() {
      if (!currentWorkspace) return;
      setLoading(true);
      const { data, error } = await supabase
        .from("customers")
        .select("*")
        .eq("workspace_id", currentWorkspace.id)
        .order("created_at", { ascending: false });
      setCustomers(data || []);
      setLoading(false);
    }
    fetchCustomers();
  }, [currentWorkspace]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Customers</h1>
        <Button asChild>
          <Link to="/customers/new">
            <Plus className="mr-2" size={18} />
            Add Customer
          </Link>
        </Button>
      </div>
      {loading ? (
        <div>Loading…</div>
      ) : customers.length === 0 ? (
        <div className="text-sm text-muted-foreground">No customers found.</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {customers.map((customer) => (
            <Card key={customer.id} className="transition hover:shadow-lg">
              <CardContent className="p-5">
                <Link to={`/customers/${customer.id}`} className="block group">
                  <CardTitle className="group-hover:text-primary transition">
                    {customer.name}
                  </CardTitle>
                  <div className="text-sm text-muted-foreground">{customer.email}</div>
                  <div className="text-xs text-muted-foreground">{customer.mobile}</div>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
