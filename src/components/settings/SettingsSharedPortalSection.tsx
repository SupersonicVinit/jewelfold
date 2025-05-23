
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useWorkspaceContext } from "@/context/WorkspaceProvider";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, CheckCircle2, XCircle, UserCircle2 } from "lucide-react";

type PortalVisibility = "public" | "private";

interface PortalRequest {
  id: string;
  name: string;
  phone: string | null;
  status: string;
  created_at: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
}

export const SettingsSharedPortalSection: React.FC = () => {
  const { currentWorkspace, updateWorkspace } = useWorkspaceContext();
  const [visibility, setVisibility] = useState<PortalVisibility>(
    (currentWorkspace?.shared_portal_visibility as PortalVisibility) ?? "public"
  );
  const [loading, setLoading] = useState(false);
  const [requests, setRequests] = useState<PortalRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Update the visibility when workspace changes
  useEffect(() => {
    if (
      currentWorkspace?.shared_portal_visibility &&
      currentWorkspace.shared_portal_visibility !== visibility
    ) {
      setVisibility(currentWorkspace.shared_portal_visibility as PortalVisibility);
    }
    // eslint-disable-next-line
  }, [currentWorkspace?.shared_portal_visibility]);

  // Fetch all portal requests if private
  useEffect(() => {
    if (currentWorkspace?.id && visibility === "private") {
      setLoadingRequests(true);
      supabase
        .from("shared_portal_requests")
        .select("*")
        .eq("workspace_id", currentWorkspace.id)
        .order("created_at", { ascending: false })
        .then(({ data, error }) => {
          if (error) {
            toast.error("Failed to load access requests");
          } else {
            setRequests(data ?? []);
          }
          setLoadingRequests(false);
        });
    } else {
      setRequests([]);
    }
  }, [currentWorkspace?.id, visibility]);

  // Update portal visibility (public/private)
  const handleToggle = async (next: boolean) => {
    if (!currentWorkspace?.id) return;
    const newVal: PortalVisibility = next ? "private" : "public";
    setLoading(true);
    const ok = await updateWorkspace(currentWorkspace.id, {
      shared_portal_visibility: newVal,
    });
    if (ok) {
      setVisibility(newVal);
      toast.success(
        newVal === "public"
          ? "Shared Portal is now Public"
          : "Shared Portal is now Private"
      );
    }
    setLoading(false);
  };

  // Approve/Reject actions for requests
  const handleAction = async (id: string, status: "accepted" | "rejected") => {
    if (!currentWorkspace?.id) return;
    setProcessingId(id);

    // Get the current user ID to be stored in reviewed_by
    let reviewedById = null;
    try {
      const { data } = await supabase.auth.getUser();
      reviewedById = data?.user?.id ?? null;
    } catch {
      reviewedById = null;
    }

    const { error } = await supabase
      .from("shared_portal_requests")
      .update({
        status,
        reviewed_by: reviewedById,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      toast.error("Could not update request.");
    } else {
      setRequests((reqs) =>
        reqs.map((r) => (r.id === id ? { ...r, status } : r))
      );
      toast.success(
        status === "accepted"
          ? "Request approved."
          : "Request rejected."
      );
    }
    setProcessingId(null);
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <div className="flex items-center gap-2">
          <UserCircle2 className="text-gold" />
          <CardTitle className="text-xl font-serif">Shared Portal Settings</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold mb-1">Shared Portal Visibility</div>
              <div className="text-muted-foreground text-sm max-w-xs">
                Public: Anyone can access your shared portal and view products and collections.<br/>
                Private: Visitors must request access to the portal (their info is sent to you for approval).
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={[
                  "px-2 py-1 rounded text-xs font-medium transition",
                  visibility === "private"
                    ? "bg-destructive/10 text-destructive"
                    : "bg-emerald-100 text-emerald-700"
                ].join(" ")}
              >
                {visibility === "private" ? "Private" : "Public"}
              </span>
              <Switch
                checked={visibility === "private"}
                onCheckedChange={handleToggle}
                disabled={loading}
              />
            </div>
          </div>
          {/* If Private, show access requests */}
          {visibility === "private" && (
            <div>
              <div className="font-medium mt-8 mb-3">Access Requests</div>
              {loadingRequests ? (
                <div className="flex items-center justify-center text-muted-foreground py-8">
                  <Loader2 className="animate-spin mr-2" />
                  Loading access requests...
                </div>
              ) : requests.length === 0 ? (
                <div className="text-muted-foreground text-sm py-6 border rounded">
                  No requests yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm border">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="py-2 px-3 text-left">Name</th>
                        <th className="py-2 px-3 text-left">Phone</th>
                        <th className="py-2 px-3 text-left">Requested At</th>
                        <th className="py-2 px-3 text-left">Status</th>
                        <th className="py-2 px-3" />
                      </tr>
                    </thead>
                    <tbody>
                      {requests.map((req) => (
                        <tr key={req.id} className="border-b">
                          <td className="py-2 px-3">{req.name}</td>
                          <td className="py-2 px-3">{req.phone ?? <span className="text-muted-foreground">-</span>}</td>
                          <td className="py-2 px-3">{new Date(req.created_at).toLocaleString()}</td>
                          <td className="py-2 px-3">
                            {req.status === "pending" && (
                              <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs">Pending</span>
                            )}
                            {req.status === "accepted" && (
                              <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs">Accepted</span>
                            )}
                            {req.status === "rejected" && (
                              <span className="bg-destructive/10 text-destructive px-2 py-1 rounded text-xs">Rejected</span>
                            )}
                          </td>
                          <td className="py-2 px-3">
                            {req.status === "pending" && (
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  disabled={!!processingId}
                                  onClick={() => handleAction(req.id, "accepted")}
                                >
                                  <CheckCircle2 className="mr-1" /> Accept
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  disabled={!!processingId}
                                  onClick={() => handleAction(req.id, "rejected")}
                                >
                                  <XCircle className="mr-1" /> Reject
                                </Button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
