import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductModal } from "@/components/modals/product-modal";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Package, Plus, Edit, Eye, Trash2 } from "lucide-react";

export default function Products() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [filters, setFilters] = useState({});

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["/api/products", filters],
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Success",
        description: "Product deleted successfully",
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

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = async (product: any) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      deleteProductMutation.mutate(product.id);
    }
  };

  const getStatusBadge = (stock: number) => {
    if (stock === 0) {
      return <Badge variant="destructive">Out of Stock</Badge>;
    } else if (stock < 10) {
      return <Badge variant="secondary">Low Stock</Badge>;
    } else {
      return <Badge variant="default">In Stock</Badge>;
    }
  };

  const columns = [
    {
      key: "product",
      label: "Product",
      render: (value: any, row: any) => (
        <div className="flex items-center">
          {row.images && row.images[0] && (
            <img 
              className="h-12 w-12 rounded-lg object-cover mr-4" 
              src={row.images[0]} 
              alt={row.title}
            />
          )}
          <div>
            <div className="text-sm font-medium text-gray-900" data-testid={`product-title-${row.id}`}>
              {row.title}
            </div>
            <div className="text-sm text-gray-500" data-testid={`product-description-${row.id}`}>
              {row.description?.substring(0, 50)}...
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "sku",
      label: "SKU",
    },
    {
      key: "categoryId",
      label: "Category",
      render: (categoryId: string) => {
        const category = categories.find((cat: any) => cat.id === categoryId);
        return category?.name || "Uncategorized";
      },
    },
    {
      key: "price",
      label: "Price",
      render: (price: string) => `$${parseFloat(price).toFixed(2)}`,
    },
    {
      key: "stock",
      label: "Stock",
    },
    {
      key: "status",
      label: "Status",
      render: (value: any, row: any) => getStatusBadge(row.stock),
    },
  ];

  const filterOptions = [
    {
      key: "category",
      label: "Category",
      options: categories.map((cat: any) => ({ value: cat.id, label: cat.name })),
    },
    {
      key: "status",
      label: "Status",
      options: [
        { value: "in-stock", label: "In Stock" },
        { value: "low-stock", label: "Low Stock" },
        { value: "out-of-stock", label: "Out of Stock" },
      ],
    },
  ];

  const actions = (row: any) => (
    <div className="flex space-x-2">
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={() => handleEdit(row)}
        data-testid={`button-edit-${row.id}`}
      >
        <Edit className="h-4 w-4 text-primary" />
      </Button>
      <Button 
        variant="ghost" 
        size="sm"
        data-testid={`button-view-${row.id}`}
      >
        <Eye className="h-4 w-4 text-gray-400" />
      </Button>
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={() => handleDelete(row)}
        data-testid={`button-delete-${row.id}`}
      >
        <Trash2 className="h-4 w-4 text-red-400" />
      </Button>
    </div>
  );

  const bulkActions = (
    <>
      <Button variant="outline" size="sm" data-testid="button-bulk-edit">
        Bulk Edit
      </Button>
      <Button variant="outline" size="sm" data-testid="button-export-selected">
        Export Selected
      </Button>
    </>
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
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-semibold text-gray-900 flex items-center" data-testid="page-title">
                <Package className="mr-3 h-6 w-6" />
                Products Management
              </h1>
              <Button 
                onClick={() => {
                  setEditingProduct(null);
                  setIsModalOpen(true);
                }}
                data-testid="button-add-product"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Product
              </Button>
            </div>
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mt-6">
            <DataTable
              data={products}
              columns={columns}
              searchPlaceholder="Search by name, SKU..."
              filters={filterOptions}
              onSearch={handleSearch}
              onFilter={handleFilter}
              onRowSelect={(selectedRows) => {
                console.log("Selected rows:", selectedRows);
              }}
              actions={actions}
              bulkActions={bulkActions}
            />
          </div>
        </div>
      </div>

      <ProductModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProduct(null);
        }}
        product={editingProduct}
        categories={categories}
      />
    </div>
  );
}
