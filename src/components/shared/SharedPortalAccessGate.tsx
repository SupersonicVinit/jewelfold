
import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SHARED_WORKSPACE_ID } from "@/constants/sharedWorkspaceId";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

type Status = "checking" | "public" | "need-request" | "waiting" | "rejected" | "accepted";

interface SharedPortalAccessGateProps {
  workspaceId?: string;
  children: React.ReactNode;
}

const GATE_KEY = (workspaceId: string) => `shared-portal-access:${workspaceId}`;

export function SharedPortalAccessGate({ workspaceId = SHARED_WORKSPACE_ID, children }: SharedPortalAccessGateProps) {
  const [status, setStatus] = useState<Status>("checking");
  const [requestId, setRequestId] = useState<string | null>(null);
  const [requestStatus, setRequestStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "" });

  // Helper: Check existing access in localStorage
  const checkAccess = useCallback(async () => {
    setStatus("checking");
    console.log("[SharedPortalAccessGate] Checking access for workspaceId:", workspaceId);

    // 1. Fetch shared_portal_visibility from workspace
    let visibility: "public" | "private" = "public";
    try {
      const { data, error } = await supabase
        .from("workspaces")
        .select("shared_portal_visibility")
        .eq("id", workspaceId)
        .maybeSingle();
      console.log("[SharedPortalAccessGate] Supabase workspace fetch result:", { data, error });
      visibility = data?.shared_portal_visibility ?? "public";
      console.log("[SharedPortalAccessGate] Portal visibility for workspace:", visibility);
      if (visibility === "public") {
        setStatus("public");
        console.log("[SharedPortalAccessGate] Portal is public, granting access");
        return;
      }
    } catch (e) {
      console.log("[SharedPortalAccessGate] Error while fetching portal visibility, defaulting to public.", e);
      setStatus("public");
      return;
    }
    // 2. If private, check for accepted access token in localStorage
    const localAccess = localStorage.getItem(GATE_KEY(workspaceId));
    console.log("[SharedPortalAccessGate] localStorage key:", GATE_KEY(workspaceId), "value:", localAccess);
    if (localAccess) {
      try {
        const token = JSON.parse(localAccess);
        console.log("[SharedPortalAccessGate] Parsed localAccess token", token);
        if (token.status === "accepted" && token.requestId) {
          setStatus("accepted");
          setRequestId(token.requestId);
          console.log("[SharedPortalAccessGate] Found accepted access - granting access");
          return;
        } 
        if (token.status === "rejected" && token.requestId) {
          setStatus("rejected");
          setRequestId(token.requestId);
          console.log("[SharedPortalAccessGate] Found rejected request - access denied");
          return;
        }
        if (token.status === "waiting" && token.requestId) {
          setStatus("waiting");
          setRequestId(token.requestId);
          console.log("[SharedPortalAccessGate] Found waiting request - polling status");
          return;
        }
      } catch (err) {
        console.log("[SharedPortalAccessGate] Error parsing localAccess:", err);
      }
    }
    console.log("[SharedPortalAccessGate] No valid access found - must request access");
    setStatus("need-request");
  }, [workspaceId]);

  // Check on mount
  useEffect(() => {
    console.log("[SharedPortalAccessGate] useEffect - checking access on mount/workspaceId change");
    checkAccess();
  }, [checkAccess]);

  // If waiting/rejected, poll status every 4s
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (status === "waiting" && requestId) {
      interval = setInterval(async () => {
        const { data, error } = await supabase
          .from("shared_portal_requests")
          .select("status")
          .eq("id", requestId)
          .maybeSingle();
        if (!error && data?.status) {
          setRequestStatus(data.status);
          if (data.status === "accepted") {
            setStatus("accepted");
            localStorage.setItem(
              GATE_KEY(workspaceId),
              JSON.stringify({ status: "accepted", requestId })
            );
            if (interval) clearInterval(interval);
          }
          if (data.status === "rejected") {
            setStatus("rejected");
            localStorage.setItem(
              GATE_KEY(workspaceId),
              JSON.stringify({ status: "rejected", requestId })
            );
            if (interval) clearInterval(interval);
          }
        }
      }, 4000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [status, requestId, workspaceId]);

  // Submitting access request
  const handleRequestAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Please provide your name.");
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from("shared_portal_requests")
      .insert({
        workspace_id: workspaceId,
        name: form.name,
        phone: form.phone,
      })
      .select()
      .maybeSingle();
    setLoading(false);
    if (error || !data) {
      toast.error("Unable to submit request. Please try again.");
      return;
    }
    setRequestId(data.id);
    setStatus("waiting");
    localStorage.setItem(
      GATE_KEY(workspaceId),
      JSON.stringify({ status: "waiting", requestId: data.id })
    );
    toast.success("Request submitted! Please wait for approval.");
  };

  // UI rendering
  if (status === "checking") {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader2 className="w-6 h-6 animate-spin mb-3" />
        <div>Checking access...</div>
      </div>
    );
  }

  if (status === "public" || status === "accepted") {
    return <>{children}</>;
  }

  if (status === "need-request") {
    return (
      <Card className="max-w-lg mx-auto mt-16">
        <CardContent className="pt-6 pb-8">
          <h2 className="text-xl font-semibold mb-2 font-serif">
            Request Access to Portal
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            This portal is private. Please provide your name and phone number to request access.
          </p>
          <form onSubmit={handleRequestAccess} className="flex flex-col gap-3">
            <Input
              placeholder="Your name"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              required
            />
            <Input
              placeholder="Phone number (optional)"
              value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              type="tel"
            />
            <Button type="submit" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Request Access"}
            </Button>
          </form>
        </CardContent>
      </Card>
    );
  }

  if (status === "waiting") {
    return (
      <Card className="max-w-lg mx-auto mt-16">
        <CardContent className="py-8">
          <Loader2 className="w-6 h-6 animate-spin mb-3 mx-auto" />
          <div className="font-medium text-center mb-2">Request Submitted</div>
          <div className="text-sm text-muted-foreground text-center">
            Your request is pending admin approval. Please keep this window open.<br />
            We'll refresh your access automatically.
          </div>
        </CardContent>
      </Card>
    );
  }

  if (status === "rejected") {
    return (
      <Card className="max-w-lg mx-auto mt-16">
        <CardContent className="py-8 text-center">
          <div className="text-destructive font-bold text-lg mb-1">Access Denied</div>
          <div className="text-sm text-muted-foreground">
            Sorry, your request was rejected.<br />
            If this was a mistake, please contact the business owner.
          </div>
        </CardContent>
      </Card>
    );
  }

  return null;
}
