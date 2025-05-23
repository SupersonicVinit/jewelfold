
import React from "react";
import Layout from "@/components/Layout";
import { BarChart2 } from "lucide-react";

const Analytics = () => {
  return (
    <Layout>
      <div className="max-w-2xl mx-auto mt-10 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <BarChart2 className="text-gold" size={28} />
          <h1 className="text-2xl font-serif font-bold">Analytics</h1>
        </div>
        <p className="text-muted-foreground">
          Analytics dashboard coming soon.
        </p>
      </div>
    </Layout>
  );
};

export default Analytics;
