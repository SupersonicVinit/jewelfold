
import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useWorkspace } from "@/hooks/useWorkspace";
import { getViewersOverTime, getNewVsExistingUsers, getViewersByCategory } from "@/services/viewerAnalyticsService";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from "recharts";
import ViewerCategoryChart from "./analytics/ViewerCategoryChart";

const ViewerAnalytics = () => {
  const { currentWorkspace } = useWorkspace();

  const { data: viewersOverTime = [], isLoading: loadingOverTime } = useQuery({
    queryKey: ['viewers-over-time', currentWorkspace?.id],
    queryFn: () => currentWorkspace ? getViewersOverTime(currentWorkspace.id) : Promise.resolve([]),
    enabled: !!currentWorkspace
  });

  const { data: newVsExisting = [], isLoading: loadingNewVsExisting } = useQuery({
    queryKey: ['new-vs-existing-users', currentWorkspace?.id],
    queryFn: () => currentWorkspace ? getNewVsExistingUsers(currentWorkspace.id) : Promise.resolve([]),
    enabled: !!currentWorkspace
  });

  const { data: viewersByCategory = [], isLoading: loadingViewersByCategory } = useQuery({
    queryKey: ['viewers-by-category', currentWorkspace?.id],
    queryFn: () => currentWorkspace ? getViewersByCategory(currentWorkspace.id) : Promise.resolve([]),
    enabled: !!currentWorkspace
  });

  const COLORS = ['#be9b52', '#1a237e'];

  if (loadingOverTime || loadingNewVsExisting || loadingViewersByCategory) {
    return (
      <div className="text-muted-foreground py-8">Loading viewer analytics...</div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Total Viewers Over Time */}
      <div>
        <h3 className="text-lg font-semibold mb-2">Total Viewers Over Time (Last 30 Days)</h3>
        <div className="w-full bg-muted rounded-lg p-4">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={viewersOverTime}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="viewers" 
                stroke="#be9b52" 
                strokeWidth={2}
                dot={{ fill: "#be9b52", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* New vs Existing Users */}
      <div>
        <h3 className="text-lg font-semibold mb-2">New Users vs Existing Users</h3>
        <div className="w-full bg-muted rounded-lg p-4">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={newVsExisting}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ type, count, percent }) => 
                  `${type}: ${count} (${(percent * 100).toFixed(0)}%)`
                }
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {newVsExisting.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Viewers by Category */}
      <ViewerCategoryChart data={viewersByCategory} />
    </div>
  );
};

export default ViewerAnalytics;
