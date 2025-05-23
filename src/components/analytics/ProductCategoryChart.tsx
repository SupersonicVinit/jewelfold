
import React from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

interface ProductCategoryChartProps {
  data: Array<{
    category: string;
    count: number;
  }>;
}

const ProductCategoryChart = ({ data }: ProductCategoryChartProps) => {
  return (
    <div className="mb-10 text-left">
      <h3 className="text-lg font-semibold mb-2">Products per Category</h3>
      <div className="w-full bg-muted rounded-lg p-4 mb-10">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="category" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" fill="#be9b52" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ProductCategoryChart;
