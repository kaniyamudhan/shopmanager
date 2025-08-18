import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ShoppingCart, Clock, Truck, AlertTriangle, Eye, Printer, Mail } from "lucide-react";

export default function Orders() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({});

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["/api/orders", filters],
  });

  const updateOrderMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await apiRequest("PUT", `/api/orders/${id}`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Success",
        description: "Order status updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSearch = (query: string) => {
    setFilters((prev: any) => ({ ...prev, search: query }));
  };

  const handleFilter = (filterValues: Record<string, string>) => {
    setFilters(filterValues);
  };

  const handleStatusChange = (orderId: string, newStatus: string) => {
    updateOrderMutation.mutate({ id: orderId, status: newStatus });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; color: string }> = {
      new: { variant: "secondary", color: "bg-blue-100 text-blue-800" },
      processing: { variant: "outline", color: "bg-yellow-100 text-yellow-800" },
      shipped: { variant: "default", color: "bg-green-100 text-green-800" },
      delivered: { variant: "default", color: "bg-green-100 text-green-800" },
      cancelled: { variant: "destructive", color: "bg-red-100 text-red-800" },
    };

    const config = statusConfig[status] || statusConfig.new;
    
    return (
      <Badge className={config.color} data-testid={`status-${status}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    const statusConfig: Record<string, string> = {
      paid: "bg-green-100 text-green-800",
      pending: "bg-yellow-100 text-yellow-800",
      refunded: "bg-red-100 text-red-800",
    };

    return (
      <Badge className={statusConfig[status] || "bg-gray-100 text-gray-800"} data-testid={`payment-status-${status}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  // Mock order stats - in real app this would come from API
  const orderStats = [
    { title: "New Orders", value: 24, icon: ShoppingCart, color: "bg-blue-500" },
    { title: "Processing", value: 18, icon: Clock, color: "bg-yellow-500" },
    { title: "Shipped", value: 156, icon: Truck, color: "bg-green-500" },
    { title: "Issues", value: 3, icon: AlertTriangle, color: "bg-red-500" },
  ];

  const columns = [
    {
      key: "orderNumber",
      label: "Order ID",
      render: (orderNumber: string) => (
        <span className="text-primary font-medium" data-testid={`order-number-${orderNumber}`}>
          {orderNumber}
        </span>
      ),
    },
    {
      key: "customer",
      label: "Customer",
      render: (value: any, row: any) => (
        <div>
          <div className="text-sm font-medium text-gray-900" data-testid={`customer-name-${row.id}`}>
            John Doe
          </div>
          <div className="text-sm text-gray-500" data-testid={`customer-email-${row.id}`}>
            john@example.com
          </div>
        </div>
      ),
    },
    {
      key: "products",
      label: "Products",
      render: (value: any, row: any) => (
        <div>
          <div className="text-sm text-gray-900">2 items</div>
          <div className="text-sm text-gray-500">Various products</div>
        </div>
      ),
    },
    {
      key: "total",
      label: "Amount",
      render: (total: string) => `$${parseFloat(total).toFixed(2)}`,
    },
    {
      key: "paymentStatus",
      label: "Payment",
      render: (paymentStatus: string) => getPaymentStatusBadge(paymentStatus),
    },
    {
      key: "status",
      label: "Status",
      render: (status: string, row: any) => (
        <Select
          value={status}
          onValueChange={(newStatus) => handleStatusChange(row.id, newStatus)}
        >
          <SelectTrigger className="w-32" data-testid={`select-order-status-${row.id}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      ),
    },
    {
      key: "createdAt",
      label: "Date",
      render: (createdAt: string) => new Date(createdAt).toLocaleDateString(),
    },
  ];

  const filterOptions = [
    {
      key: "status",
      label: "Status",
      options: [
        { value: "new", label: "New" },
        { value: "processing", label: "Processing" },
        { value: "shipped", label: "Shipped" },
        { value: "delivered", label: "Delivered" },
        { value: "cancelled", label: "Cancelled" },
      ],
    },
    {
      key: "paymentStatus",
      label: "Payment Status",
      options: [
        { value: "paid", label: "Paid" },
        { value: "pending", label: "Pending" },
        { value: "refunded", label: "Refunded" },
      ],
    },
    {
      key: "dateRange",
      label: "Date Range",
      options: [
        { value: "today", label: "Today" },
        { value: "week", label: "This Week" },
        { value: "month", label: "This Month" },
        { value: "custom", label: "Custom Range" },
      ],
    },
  ];

  const actions = (row: any) => (
    <div className="flex space-x-2">
      <Button 
        variant="ghost" 
        size="sm" 
        title="View Details"
        data-testid={`button-view-order-${row.id}`}
      >
        <Eye className="h-4 w-4 text-primary" />
      </Button>
      <Button 
        variant="ghost" 
        size="sm" 
        title="Print Invoice"
        data-testid={`button-print-invoice-${row.id}`}
      >
        <Printer className="h-4 w-4 text-gray-400" />
      </Button>
      <Button 
        variant="ghost" 
        size="sm" 
        title="Contact Customer"
        data-testid={`button-contact-customer-${row.id}`}
      >
        <Mail className="h-4 w-4 text-green-400" />
      </Button>
    </div>
  );

  if (isLoading) {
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
            <h1 className="text-2xl font-semibold text-gray-900 flex items-center" data-testid="page-title">
              <ShoppingCart className="mr-3 h-6 w-6" />
              Order Management
            </h1>
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            {/* Order Stats */}
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {orderStats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.title}>
                    <CardContent className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className={`w-8 h-8 ${stat.color} rounded-md flex items-center justify-center`}>
                            <Icon className="h-5 w-5 text-white" />
                          </div>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate" data-testid={`stats-title-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                              {stat.title}
                            </dt>
                            <dd className="text-lg font-medium text-gray-900" data-testid={`stats-value-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                              {stat.value}
                            </dd>
                          </dl>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Orders Table */}
            <div className="mt-6">
              <DataTable
                data={orders}
                columns={columns}
                searchPlaceholder="Order ID, Customer..."
                filters={filterOptions}
                onSearch={handleSearch}
                onFilter={handleFilter}
                actions={actions}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
