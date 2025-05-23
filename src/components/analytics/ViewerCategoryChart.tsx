
import React from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

interface ViewerCategoryChartProps {
  data: Array<{
    category: string;
    viewers: number;
  }>;
}

const ViewerCategoryChart = ({ data }: ViewerCategoryChartProps) => {
  return (
    <div className="text-left">
      <h3 className="text-lg font-semibold mb-2">Viewers by Product Category</h3>
      <div className="w-full bg-muted rounded-lg p-4">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="category" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="viewers" fill="#be9b52" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ViewerCategoryChart;
