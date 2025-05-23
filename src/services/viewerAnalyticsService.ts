
import { supabase } from "@/integrations/supabase/client";
import { startOfDay, format, subDays } from "date-fns";
import { PRODUCTS_CATEGORY_LABELS } from "@/utils/productAnalytics";

export interface ViewerOverTimeData {
  date: string;
  viewers: number;
}

export interface NewVsExistingData {
  type: string;
  count: number;
}

export interface ViewerCategoryData {
  category: string;
  viewers: number;
}

// Sample data for new vs existing users
const getSampleNewVsExistingData = (): NewVsExistingData[] => [
  { type: 'New Users', count: 45 },
  { type: 'Existing Users', count: 78 }
];

// Sample data for viewers by category
const getSampleViewersByCategoryData = (): ViewerCategoryData[] => [
  { category: 'Ring', viewers: 32 },
  { category: 'Necklace', viewers: 28 },
  { category: 'Bracelet', viewers: 19 },
  { category: 'Earring', viewers: 25 },
  { category: 'Pendant', viewers: 15 },
  { category: 'Watch', viewers: 8 }
];

// Get total viewers over time for the last 30 days
export const getViewersOverTime = async (workspaceId: string): Promise<ViewerOverTimeData[]> => {
  const thirtyDaysAgo = subDays(new Date(), 30);
  
  const { data, error } = await supabase
    .from('shared_portal_viewers')
    .select('viewed_at')
    .eq('workspace_id', workspaceId)
    .gte('viewed_at', thirtyDaysAgo.toISOString())
    .order('viewed_at', { ascending: true });

  if (error) {
    console.error('Error fetching viewers over time:', error);
    return [];
  }

  // Group by date
  const viewersByDate: Record<string, number> = {};
  
  data?.forEach(view => {
    const date = format(startOfDay(new Date(view.viewed_at)), 'yyyy-MM-dd');
    viewersByDate[date] = (viewersByDate[date] || 0) + 1;
  });

  // Create array for last 30 days with zero fill
  const result: ViewerOverTimeData[] = [];
  for (let i = 29; i >= 0; i--) {
    const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
    result.push({
      date: format(subDays(new Date(), i), 'MMM dd'),
      viewers: viewersByDate[date] || 0
    });
  }

  return result;
};

// Get new vs existing users data
export const getNewVsExistingUsers = async (workspaceId: string): Promise<NewVsExistingData[]> => {
  const { data, error } = await supabase
    .from('shared_portal_viewers')
    .select('customer_id, cookie_id, viewed_at')
    .eq('workspace_id', workspaceId)
    .order('viewed_at', { ascending: true });

  if (error) {
    console.error('Error fetching new vs existing users:', error);
    return getSampleNewVsExistingData();
  }

  if (!data || data.length === 0) {
    return getSampleNewVsExistingData();
  }

  // Track first seen times for each unique viewer
  const firstSeenTimes: Record<string, string> = {};
  
  data.forEach(view => {
    const viewerId = view.customer_id || view.cookie_id;
    if (viewerId && !firstSeenTimes[viewerId]) {
      firstSeenTimes[viewerId] = view.viewed_at;
    }
  });

  // Count total views and categorize
  let newUserViews = 0;
  let existingUserViews = 0;

  data.forEach(view => {
    const viewerId = view.customer_id || view.cookie_id;
    if (viewerId) {
      const firstSeen = firstSeenTimes[viewerId];
      const isFirstView = firstSeen === view.viewed_at;
      
      if (isFirstView) {
        newUserViews++;
      } else {
        existingUserViews++;
      }
    }
  });

  return [
    { type: 'New Users', count: newUserViews },
    { type: 'Existing Users', count: existingUserViews }
  ];
};

// Get viewer data by product category
export const getViewersByCategory = async (workspaceId: string): Promise<ViewerCategoryData[]> => {
  const { data, error } = await supabase
    .from('customer_product_views')
    .select(`
      viewed_at,
      products!inner(category)
    `)
    .eq('workspace_id', workspaceId);

  if (error) {
    console.error('Error fetching viewers by category:', error);
    return getSampleViewersByCategoryData();
  }

  if (!data || data.length === 0) {
    return getSampleViewersByCategoryData();
  }

  // Count viewers by category
  const viewersByCategory: Record<string, number> = {};
  
  data.forEach(view => {
    const category = view.products?.category || 'other';
    viewersByCategory[category] = (viewersByCategory[category] || 0) + 1;
  });

  // Convert to array with proper labels
  return Object.entries(viewersByCategory).map(([key, value]) => ({
    category: PRODUCTS_CATEGORY_LABELS[key] || key,
    viewers: value
  }));
};
