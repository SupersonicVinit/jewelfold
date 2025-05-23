
import React, { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useWorkspaceContext } from "@/context/WorkspaceProvider";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Edit, Trash2, MoreVertical } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogCancel, AlertDialogFooter, AlertDialogAction } from "@/components/ui/alert-dialog";
import { toast } from "sonner";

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
  const {
    currentWorkspace
  } = useWorkspaceContext();
  const [customers, setCustomers] = useState<CustomerWithLastActive[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState<null | string>(null); // customer id
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchCustomersAndActivity() {
      if (!currentWorkspace) return;
      setLoading(true);

      // Fetch customers
      const {
        data: customers,
        error
      } = await supabase.from("customers").select("id, name, mobile, email").eq("workspace_id", currentWorkspace.id).order("created_at", {
        ascending: false
      });
      if (!customers) {
        setCustomers([]);
        setLoading(false);
        return;
      }

      // Fetch last activity for each customer (one query for all)
      const {
        data: activityLogs
      } = await supabase.from("customer_activity_logs").select("customer_id, created_at").eq("workspace_id", currentWorkspace.id);

      // Map customerId -> latest created_at date
      const lastActiveMap: Record<string, string> = {};
      if (activityLogs) {
        activityLogs.forEach(log => {
          const prev = lastActiveMap[log.customer_id];
          if (!prev || new Date(log.created_at) > new Date(prev)) {
            lastActiveMap[log.customer_id] = log.created_at;
          }
        });
      }
      setCustomers(customers.map(customer => ({
        ...customer,
        lastActive: lastActiveMap[customer.id]
      })));
      setLoading(false);
    }
    fetchCustomersAndActivity();
  }, [currentWorkspace]);

  const handleDelete = async (id: string) => {
    setDeleteDialog(null);
    const { error } = await supabase
      .from("customers")
      .delete()
      .eq("id", id);
    if (error) {
      toast.error("Failed to delete customer");
      return;
    }
    setCustomers(customers.filter((c) => c.id !== id));
    toast.success("Customer deleted");
  };

  return <div className="px-[35px] py-[35px]">
      <div className="flex items-center justify-between mb-6 my-[60px] px-0 mx-[10px]">
        <h1 className="text-2xl font-bold">Customers</h1>
        <Button asChild>
          <Link to="/customers/new">
            <Plus className="mr-2" size={18} />
            Add Customer
          </Link>
        </Button>
      </div>
      {loading ? <div>Loading…</div> : customers.length === 0 ? <div className="text-sm text-muted-foreground">No customers found.</div> : <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Mobile</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Last Active</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map(customer => (
                <TableRow key={customer.id} className="hover:bg-accent transition">
                  <TableCell className="font-medium cursor-pointer" onClick={() => window.open(`/customers/${customer.id}`, "_self")}>
                    {customer.name}
                  </TableCell>
                  <TableCell onClick={() => window.open(`/customers/${customer.id}`, "_self")} className="cursor-pointer">
                    {customer.mobile || "--"}
                  </TableCell>
                  <TableCell onClick={() => window.open(`/customers/${customer.id}`, "_self")} className="cursor-pointer">
                    {/* Location not in schema yet */}
                    --
                  </TableCell>
                  <TableCell onClick={() => window.open(`/customers/${customer.id}`, "_self")} className="cursor-pointer">
                    {customer.lastActive ? new Date(customer.lastActive).toLocaleString() : "--"}
                  </TableCell>
                  <TableCell className="pr-2 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="p-1 px-2 outline-none focus:ring-0">
                          <MoreVertical size={20} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-32">
                        <DropdownMenuItem
                          onClick={() => navigate(`/customers/${customer.id}/edit`)}
                        >
                          <Edit className="mr-2" size={16} /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <AlertDialog open={deleteDialog === customer.id} onOpenChange={(open) => setDeleteDialog(open ? customer.id : null)}>
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem
                              onSelect={e => {
                                e.preventDefault();
                                setDeleteDialog(customer.id);
                              }}
                              className="text-red-600"
                            >
                              <Trash2 className="mr-2" size={16} /> Delete
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Customer?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete <b>{customer.name}</b>? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-red-600 hover:bg-red-700 text-white"
                                onClick={() => handleDelete(customer.id)}
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>}
    </div>;
}
