import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FAQModal } from "@/components/modals/faq-modal";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { HelpCircle, Plus, Edit, Eye, Trash2 } from "lucide-react";

export default function FAQ() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFAQ, setEditingFAQ] = useState(null);
  const [filters, setFilters] = useState({});

  const { data: faqs = [], isLoading } = useQuery({
    queryKey: ["/api/faqs", filters],
  });

  const deleteFAQMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/faqs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/faqs"] });
      toast({
        title: "Success",
        description: "FAQ deleted successfully",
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

  const handleEdit = (faq: any) => {
    setEditingFAQ(faq);
    setIsModalOpen(true);
  };

  const handleDelete = async (faq: any) => {
    if (window.confirm("Are you sure you want to delete this FAQ?")) {
      deleteFAQMutation.mutate(faq.id);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, string> = {
      published: "bg-green-100 text-green-800",
      draft: "bg-yellow-100 text-yellow-800",
    };

    return (
      <Badge className={statusConfig[status] || "bg-gray-100 text-gray-800"} data-testid={`status-${status}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const columns = [
    {
      key: "question",
      label: "Question",
      render: (question: string, row: any) => (
        <div>
          <div className="text-sm font-medium text-gray-900" data-testid={`faq-question-${row.id}`}>
            {question}
          </div>
          <div className="text-sm text-gray-500" data-testid={`faq-answer-preview-${row.id}`}>
            {row.answer?.substring(0, 100)}...
          </div>
        </div>
      ),
    },
    {
      key: "category",
      label: "Category",
      render: (category: string) => category || "General",
    },
    {
      key: "status",
      label: "Status",
      render: (status: string) => getStatusBadge(status),
    },
    {
      key: "updatedAt",
      label: "Last Updated",
      render: (updatedAt: string) => new Date(updatedAt).toLocaleDateString(),
    },
  ];

  const filterOptions = [
    {
      key: "category",
      label: "Category",
      options: [
        { value: "shipping", label: "Shipping" },
        { value: "returns", label: "Returns" },
        { value: "payment", label: "Payment" },
        { value: "products", label: "Products" },
        { value: "general", label: "General" },
      ],
    },
    {
      key: "status",
      label: "Status",
      options: [
        { value: "published", label: "Published" },
        { value: "draft", label: "Draft" },
      ],
    },
  ];

  const actions = (row: any) => (
    <div className="flex space-x-2">
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={() => handleEdit(row)}
        data-testid={`button-edit-faq-${row.id}`}
      >
        <Edit className="h-4 w-4 text-primary" />
      </Button>
      <Button 
        variant="ghost" 
        size="sm"
        data-testid={`button-view-faq-${row.id}`}
      >
        <Eye className="h-4 w-4 text-gray-400" />
      </Button>
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={() => handleDelete(row)}
        data-testid={`button-delete-faq-${row.id}`}
      >
        <Trash2 className="h-4 w-4 text-red-400" />
      </Button>
    </div>
  );

  const bulkActions = (
    <>
      <Button variant="outline" size="sm" data-testid="button-bulk-publish">
        Bulk Publish
      </Button>
      <Button variant="outline" size="sm" data-testid="button-export-faqs">
        Export FAQs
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
                <HelpCircle className="mr-3 h-6 w-6" />
                FAQ Management
              </h1>
              <Button 
                onClick={() => {
                  setEditingFAQ(null);
                  setIsModalOpen(true);
                }}
                data-testid="button-add-faq"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add FAQ
              </Button>
            </div>
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mt-6">
            <DataTable
              data={faqs}
              columns={columns}
              searchPlaceholder="Search questions..."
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

      <FAQModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingFAQ(null);
        }}
        faq={editingFAQ}
      />
    </div>
  );
}
