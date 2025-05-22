
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { User2 } from "lucide-react";

export function CustomerNavLink() {
  const location = useLocation();
  const isActive = location.pathname.startsWith("/customers");
  return (
    <Link
      to="/customers"
      className={`flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accent transition text-sm font-medium ${
        isActive ? "bg-accent text-primary" : "text-muted-foreground"
      }`}
    >
      <User2 size={18} />
      <span>Customers</span>
    </Link>
  );
}
