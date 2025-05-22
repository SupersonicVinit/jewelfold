
import React, { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useWorkspaceContext } from "@/context/WorkspaceProvider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";

export default function CustomerCreate() {
  const { currentWorkspace } = useWorkspaceContext();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !currentWorkspace) {
      toast.error("Customer name is required");
      return;
    }
    setLoading(true);
    const { error, data } = await supabase
      .from("customers")
      .insert({
        name: name.trim(),
        mobile: mobile.trim() || null,
        email: email.trim() || null,
        workspace_id: currentWorkspace.id,
      })
      .select()
      .single();
    setLoading(false);
    if (error) {
      toast.error("Error creating customer");
    } else {
      toast.success("Customer created");
      navigate(`/customers/${data.id}`);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Add Customer</h1>
      <form className="space-y-4 max-w-md" onSubmit={handleSubmit}>
        <div>
          <Input
            placeholder="Full Name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <Input
            placeholder="Mobile"
            value={mobile}
            onChange={e => setMobile(e.target.value)}
            type="tel"
          />
        </div>
        <div>
          <Input
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            type="email"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Add Customer"}
          </Button>
          <Button variant="outline" asChild>
            <Link to="/customers">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
