
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart2 } from "lucide-react";

export const SettingsAnalyticsSection: React.FC = () => {
  // In a real app, pull these from APIs/supabase/etc
  const stats = [
    {
      label: "Total Products",
      value: 154,
    },
    {
      label: "Total Collections",
      value: 17,
    },
    {
      label: "Shared Portal Views (This Month)",
      value: 633,
    },
  ];

  return (
    <Card className="mb-8">
      <CardHeader>
        <div className="flex items-center gap-2">
          <BarChart2 className="text-gold" />
          <CardTitle className="text-xl font-serif">Analytics</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded bg-muted px-4 py-6 flex flex-col items-center shadow-sm"
            >
              <div className="text-2xl font-bold text-navy-dark">{stat.value}</div>
              <div className="text-muted-foreground text-sm mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
