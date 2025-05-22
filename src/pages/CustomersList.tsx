
import React, { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useWorkspaceContext } from "@/context/WorkspaceProvider";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Customers Table Row definition
export interface Customer {
  id: string;
  name: string;
  mobile?: string;
  email?: string;
}

interface CustomerWithLastActive extends Customer {
  lastActive?: string; // ISO string or undefined
}

export default function CustomersList() {
  const { currentWorkspace } = useWorkspaceContext();
  const [customers, setCustomers] = useState<CustomerWithLastActive[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCustomersAndActivity() {
      if (!currentWorkspace) return;
      setLoading(true);

      // Fetch customers
      const { data: customers, error } = await supabase
        .from("customers")
        .select("id, name, mobile, email")
        .eq("workspace_id", currentWorkspace.id)
        .order("created_at", { ascending: false });

      if (!customers) {
        setCustomers([]);
        setLoading(false);
        return;
      }

      // Fetch last activity for each customer (one query for all)
      const { data: activityLogs } = await supabase
        .from("customer_activity_logs")
        .select("customer_id, created_at")
        .eq("workspace_id", currentWorkspace.id);

      // Map customerId -> latest created_at date
      const lastActiveMap: Record<string, string> = {};
      if (activityLogs) {
        activityLogs.forEach((log) => {
          const prev = lastActiveMap[log.customer_id];
          if (!prev || new Date(log.created_at) > new Date(prev)) {
            lastActiveMap[log.customer_id] = log.created_at;
          }
        });
      }

      setCustomers(
        customers.map((customer) => ({
          ...customer,
          lastActive: lastActiveMap[customer.id],
        }))
      );
      setLoading(false);
    }
    fetchCustomersAndActivity();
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
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Mobile</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Last Active</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((customer) => (
                <TableRow
                  key={customer.id}
                  className="cursor-pointer hover:bg-accent transition"
                  onClick={() =>
                    window.open(`/customers/${customer.id}`, "_self")
                  }
                >
                  <TableCell className="font-medium">
                    {customer.name}
                  </TableCell>
                  <TableCell>
                    {customer.mobile || "--"}
                  </TableCell>
                  <TableCell>
                    {/* Location not in schema yet */}
                    --
                  </TableCell>
                  <TableCell>
                    {customer.lastActive
                      ? new Date(customer.lastActive).toLocaleString()
                      : "--"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
