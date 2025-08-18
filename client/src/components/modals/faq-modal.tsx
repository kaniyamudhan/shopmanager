import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface FAQModalProps {
  isOpen: boolean;
  onClose: () => void;
  faq?: any;
}

export function FAQModal({ isOpen, onClose, faq }: FAQModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    question: "",
    answer: "",
    category: "",
    status: "draft",
    order: 0,
  });

  useEffect(() => {
    if (faq) {
      setFormData({
        question: faq.question || "",
        answer: faq.answer || "",
        category: faq.category || "",
        status: faq.status || "draft",
        order: faq.order || 0,
      });
    } else {
      setFormData({
        question: "",
        answer: "",
        category: "",
        status: "draft",
        order: 0,
      });
    }
  }, [faq]);

  const saveFAQMutation = useMutation({
    mutationFn: async (data: any) => {
      const url = faq ? `/api/faqs/${faq.id}` : "/api/faqs";
      const method = faq ? "PUT" : "POST";
      
      const response = await apiRequest(method, url, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/faqs"] });
      toast({
        title: "Success",
        description: `FAQ ${faq ? "updated" : "created"} successfully`,
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    saveFAQMutation.mutate(formData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle data-testid="modal-title">
            {faq ? "Edit FAQ" : "Add New FAQ"}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            {/* Question */}
            <div>
              <Label htmlFor="question">Question *</Label>
              <Input
                id="question"
                type="text"
                required
                value={formData.question}
                onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                placeholder="Enter the FAQ question"
                data-testid="input-faq-question"
              />
            </div>

            {/* Answer */}
            <div>
              <Label htmlFor="answer">Answer *</Label>
              <Textarea
                id="answer"
                rows={6}
                required
                value={formData.answer}
                onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                placeholder="Enter the detailed answer"
                data-testid="textarea-faq-answer"
              />
            </div>

            {/* Category and Status */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="category">Category</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger data-testid="select-faq-category">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="shipping">Shipping</SelectItem>
                    <SelectItem value="returns">Returns</SelectItem>
                    <SelectItem value="payment">Payment</SelectItem>
                    <SelectItem value="products">Products</SelectItem>
                    <SelectItem value="general">General</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="status">Status</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(value) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger data-testid="select-faq-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Order */}
            <div>
              <Label htmlFor="order">Display Order</Label>
              <Input
                id="order"
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                placeholder="0"
                data-testid="input-faq-order"
              />
              <p className="text-sm text-gray-500 mt-1">
                Lower numbers appear first. Use 0 for default ordering.
              </p>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <Button type="button" variant="outline" onClick={onClose} data-testid="button-cancel">
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={saveFAQMutation.isPending}
              data-testid="button-save-faq"
            >
              {saveFAQMutation.isPending 
                ? "Saving..." 
                : faq 
                  ? "Update FAQ" 
                  : "Add FAQ"
              }
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
