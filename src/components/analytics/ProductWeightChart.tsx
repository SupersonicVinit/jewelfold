
import React from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

interface ProductWeightChartProps {
  data: Array<{
    range: string;
    count: number;
  }>;
}

const ProductWeightChart = ({ data }: ProductWeightChartProps) => {
  return (
    <div className="text-left">
      <h3 className="text-lg font-semibold mb-2">Products per Weight Range</h3>
      <div className="w-full bg-muted rounded-lg p-4">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="range" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" fill="#1a237e" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ProductWeightChart;
