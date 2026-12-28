import { useEffect, useState } from 'react';
import { DashboardArea } from './navigation';

// Mock API functions - will be replaced with real API calls
// These are placeholder hooks that demonstrate the dashboard UI structure

export function useDashboard(area: DashboardArea) {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [userName, setUserName] = useState<string>('User');
  const [userRole, setUserRole] = useState<DashboardArea>('user');

  // Fetch data based on area
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // TODO: Replace with real API calls
        // const response = await fetch(`/api/dashboard/${area}`);
        // const result = await response.json();
        // setData(result.data);
        // setUserName(result.userName);
        // setUserRole(result.userRole);

        // Mock data for demonstration
        const mockData = getMockData(area);
        setData(mockData.data);
        setUserName(mockData.userName);
        setUserRole(mockData.userRole);
      } catch (error) {
        setIsError(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    // Reset on area change
    return () => {
      setData(null);
      setIsLoading(true);
    };
  }, [area]);

  return {
    data,
    isLoading,
    isError,
    userName,
    userRole,
    pageLabel: data?.pageLabel,
  };
}

function getMockData(area: DashboardArea) {
  switch (area) {
    case 'user': {
      return {
        userName: 'Alex Morgan',
        userRole: 'user' as DashboardArea,
        data: {
          totalOrders: 12,
          totalSpent: 345.75,
          monthlySpending: [
            { month: 'Jan', amount: 45.5 },
            { month: 'Feb', amount: 28.3 },
            { month: 'Mar', amount: 52.1 },
          ],
          orderStatusDist: {
            pending: 3,
            confirmed: 4,
            shipped: 3,
            delivered: 2,
          },
          recentOrders: [
            {
              id: '#ORD-8934',
              status: 'delivered',
              paymentStatus: 'paid',
              amount: 89.99,
              createdAt: new Date('2024-01-15'),
              listingTitle: 'Modern Sofa Set',
            },
          ],
          pageLabel: 'Overview',
        },
      };
    }
    case 'seller': {
      return {
        userName: 'Rahim Khan',
        userRole: 'seller' as DashboardArea,
        data: {
          totalListings: 8,
          activeListings: 5,
          pendingListings: 2,
          soldListings: 1,
          totalOrders: 15,
          totalRevenue: 2890.5,
          monthlyRevenue: [
            { month: 'Jan', revenue: 450.25 },
            { month: 'Feb', revenue: 320.8 },
            { month: 'Mar', revenue: 512.1 },
          ],
          listingStatusDist: {
            active: 5,
            pending: 2,
            sold: 1,
          },
          popularCategories: [
            { name: 'Electronics', count: 3 },
            { name: 'Fashion', count: 2 },
          ],
          pageLabel: 'Overview',
        },
      };
    }
    case 'admin': {
      return {
        userName: 'System Admin',
        userRole: 'admin' as DashboardArea,
        data: {
          totalUsers: 156,
          totalSellers: 23,
          totalListings: 89,
          totalOrders: 442,
          totalRevenue: 12890.75,
          listingStatusDist: {
            active: 52,
            pending: 18,
            sold: 12,
            pendingReview: 7,
          },
          monthlyListings: [
            { month: 'Jan', count: 12 },
            { month: 'Feb', count: 8 },
            { month: 'Mar', count: 15 },
          ],
          monthlyOrders: [
            { month: 'Jan', count: 45 },
            { month: 'Feb', count: 38 },
            { month: 'Mar', count: 52 },
          ],
          monthlyRevenue: [
            { month: 'Jan', revenue: 2890.5 },
            { month: 'Feb', revenue: 2450.3 },
            { month: 'Mar', revenue: 3120.75 },
          ],
          pendingSellerCount: 5,
          approvedSellerCount: 18,
          rejectedSellerCount: 2,
          popularCategories: [
            { name: 'Electronics', count: 24 },
            { name: 'Fashion', count: 18 },
            { name: 'Home & Garden', count: 15 },
          ],
          pageLabel: 'Overview',
        },
      };
    }
    default:
      return { userName: 'User', userRole: 'user' as DashboardArea, data: null };
  }
}