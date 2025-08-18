import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { StatsCard } from "@/components/stats-card";
import { SalesChart } from "@/components/charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, ShoppingCart, Package, Users, TrendingUp, AlertTriangle } from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  // Mock data for charts - in real app this would come from API
  const salesData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "Sales",
        data: [12000, 19000, 15000, 25000, 22000, 30000],
        borderColor: "hsl(203.8863, 88.2845%, 53.1373%)",
        backgroundColor: "hsla(203.8863, 88.2845%, 53.1373%, 0.1)",
        tension: 0.4,
      },
    ],
  };

  // Mock recent orders data
  const recentOrders = [
    {
      id: "#ORD-001",
      customer: "John Doe",
      amount: "$125.00",
      status: "delivered",
    },
    {
      id: "#ORD-002", 
      customer: "Jane Smith",
      amount: "$89.50",
      status: "processing",
    },
    {
      id: "#ORD-003",
      customer: "Mike Johnson", 
      amount: "$200.00",
      status: "pending",
    },
  ];

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      delivered: "default",
      processing: "secondary", 
      pending: "outline",
    };
    
    return (
      <Badge variant={variants[status] || "outline"} data-testid={`status-${status}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (statsLoading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 lg:pl-64">
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 lg:pl-64 overflow-auto">
        <div className="py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            <h1 className="text-2xl font-semibold text-gray-900" data-testid="page-title">
              Dashboard Overview
            </h1>
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            {/* Stats Cards */}
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <StatsCard
                title="Total Revenue"
                value={`$${stats?.totalRevenue || 0}`}
                change="12% from last month"
                changeType="positive"
                icon={DollarSign}
                iconColor="bg-green-500"
              />
              <StatsCard
                title="Total Orders"
                value={stats?.totalOrders || 0}
                change="8% from last week"
                changeType="positive"
                icon={ShoppingCart}
                iconColor="bg-blue-500"
              />
              <StatsCard
                title="Products"
                value={stats?.totalProducts || 0}
                change={`${stats?.lowStockProducts || 0} low stock items`}
                changeType={stats?.lowStockProducts > 0 ? "negative" : "neutral"}
                icon={Package}
                iconColor="bg-yellow-500"
              />
              <StatsCard
                title="Customers"
                value="1,235"
                change="15% new this month"
                changeType="positive"
                icon={Users}
                iconColor="bg-purple-500"
              />
            </div>

            {/* Charts and Tables */}
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
              {/* Sales Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="mr-2 h-5 w-5" />
                    Sales Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <SalesChart data={salesData} />
                  </div>
                </CardContent>
              </Card>

              {/* Recent Orders */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <ShoppingCart className="mr-2 h-5 w-5" />
                    Recent Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentOrders.map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-md">
                        <div className="flex items-center space-x-3">
                          <div>
                            <div className="text-sm font-medium text-gray-900" data-testid={`order-id-${order.id}`}>
                              {order.id}
                            </div>
                            <div className="text-sm text-gray-500" data-testid={`order-customer-${order.id}`}>
                              {order.customer}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="text-sm font-medium text-gray-900" data-testid={`order-amount-${order.id}`}>
                            {order.amount}
                          </div>
                          {getStatusBadge(order.status)}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Low Stock Alert */}
            {stats?.lowStockProducts > 0 && (
              <Card className="mt-8 border-yellow-200 bg-yellow-50">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <AlertTriangle className="h-6 w-6 text-yellow-600 mr-3" />
                    <div>
                      <h3 className="text-lg font-medium text-yellow-800">
                        Low Stock Alert
                      </h3>
                      <p className="text-yellow-700">
                        You have {stats.lowStockProducts} products with low or no stock. 
                        Consider restocking to avoid order fulfillment issues.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
