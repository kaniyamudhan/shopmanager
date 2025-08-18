import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, X } from "lucide-react";

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: any;
  categories: any[];
}

export function ProductModal({ isOpen, onClose, product, categories }: ProductModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    title: "",
    categoryId: "",
    description: "",
    sku: "",
    price: "",
    stock: "",
    shippingInfo: "",
    tags: [] as string[],
    specifications: [] as Array<{ name: string; value: string }>,
  });

  const [newTag, setNewTag] = useState("");
  const [newSpec, setNewSpec] = useState({ name: "", value: "" });

  useEffect(() => {
    if (product) {
      setFormData({
        title: product.title || "",
        categoryId: product.categoryId || "",
        description: product.description || "",
        sku: product.sku || "",
        price: product.price || "",
        stock: product.stock?.toString() || "",
        shippingInfo: product.shippingInfo || "",
        tags: product.tags || [],
        specifications: product.specifications || [],
      });
    } else {
      setFormData({
        title: "",
        categoryId: "",
        description: "",
        sku: "",
        price: "",
        stock: "",
        shippingInfo: "",
        tags: [],
        specifications: [],
      });
    }
  }, [product]);

  const createProductMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const url = product ? `/api/products/${product.id}` : "/api/products";
      const method = product ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method,
        body: data,
        credentials: "include",
      });
      
      if (!response.ok) {
        throw new Error("Failed to save product");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Success",
        description: `Product ${product ? "updated" : "created"} successfully`,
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
    
    const formDataObj = new FormData();
    
    // Add form fields
    Object.entries(formData).forEach(([key, value]) => {
      if (key === "tags" || key === "specifications") {
        formDataObj.append(key, JSON.stringify(value));
      } else {
        formDataObj.append(key, value as string);
      }
    });

    // Add images
    const imageInput = document.getElementById("images") as HTMLInputElement;
    if (imageInput?.files) {
      Array.from(imageInput.files).forEach((file) => {
        formDataObj.append("images", file);
      });
    }

    createProductMutation.mutate(formDataObj);
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()],
      }));
      setNewTag("");
    }
  };

  const removeTag = (index: number) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index),
    }));
  };

  const addSpecification = () => {
    if (newSpec.name.trim() && newSpec.value.trim()) {
      setFormData(prev => ({
        ...prev,
        specifications: [...prev.specifications, { ...newSpec }],
      }));
      setNewSpec({ name: "", value: "" });
    }
  };

  const removeSpecification = (index: number) => {
    setFormData(prev => ({
      ...prev,
      specifications: prev.specifications.filter((_, i) => i !== index),
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle data-testid="modal-title">
            {product ? "Edit Product" : "Add New Product"}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Product Title */}
            <div className="sm:col-span-2">
              <Label htmlFor="title">Product Title *</Label>
              <Input
                id="title"
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                data-testid="input-product-title"
              />
            </div>

            {/* Category */}
            <div>
              <Label htmlFor="category">Category *</Label>
              <Select 
                value={formData.categoryId} 
                onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
                required
              >
                <SelectTrigger data-testid="select-category">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Price */}
            <div>
              <Label htmlFor="price">Price *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                required
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                data-testid="input-price"
              />
            </div>

            {/* Stock */}
            <div>
              <Label htmlFor="stock">Stock Quantity *</Label>
              <Input
                id="stock"
                type="number"
                required
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                data-testid="input-stock"
              />
            </div>

            {/* SKU */}
            <div>
              <Label htmlFor="sku">SKU</Label>
              <Input
                id="sku"
                type="text"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                data-testid="input-sku"
              />
            </div>

            {/* Description */}
            <div className="sm:col-span-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                rows={4}
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                data-testid="textarea-description"
              />
            </div>

            {/* Images */}
            <div className="sm:col-span-2">
              <Label htmlFor="images">Product Images</Label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                <div className="space-y-1 text-center">
                  <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div className="flex text-sm text-gray-600">
                    <label htmlFor="images" className="relative cursor-pointer bg-white rounded-md font-medium text-primary hover:text-blue-500">
                      <span>Upload files</span>
                      <input 
                        id="images" 
                        name="images" 
                        type="file" 
                        className="sr-only" 
                        multiple 
                        accept="image/*"
                        data-testid="input-images"
                      />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB each</p>
                </div>
              </div>
            </div>

            {/* Specifications */}
            <div className="sm:col-span-2">
              <Label>Specifications</Label>
              <div className="space-y-2">
                {formData.specifications.map((spec, index) => (
                  <div key={index} className="flex space-x-2 items-center">
                    <Input value={spec.name} readOnly placeholder="Name" className="flex-1" />
                    <Input value={spec.value} readOnly placeholder="Value" className="flex-1" />
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={() => removeSpecification(index)}
                      data-testid={`button-remove-spec-${index}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <div className="flex space-x-2">
                  <Input
                    placeholder="Specification name"
                    value={newSpec.name}
                    onChange={(e) => setNewSpec({ ...newSpec, name: e.target.value })}
                    className="flex-1"
                    data-testid="input-new-spec-name"
                  />
                  <Input
                    placeholder="Value"
                    value={newSpec.value}
                    onChange={(e) => setNewSpec({ ...newSpec, value: e.target.value })}
                    className="flex-1"
                    data-testid="input-new-spec-value"
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={addSpecification}
                    data-testid="button-add-spec"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Tags */}
            <div className="sm:col-span-2">
              <Label>Tags/Keywords</Label>
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag, index) => (
                    <span 
                      key={index} 
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                    >
                      {tag}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="ml-1 h-4 w-4 p-0"
                        onClick={() => removeTag(index)}
                        data-testid={`button-remove-tag-${index}`}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </span>
                  ))}
                </div>
                <div className="flex space-x-2">
                  <Input
                    placeholder="Add tag"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    className="flex-1"
                    data-testid="input-new-tag"
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={addTag}
                    data-testid="button-add-tag"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Shipping Info */}
            <div className="sm:col-span-2">
              <Label htmlFor="shippingInfo">Shipping Information</Label>
              <Textarea
                id="shippingInfo"
                rows={2}
                value={formData.shippingInfo}
                onChange={(e) => setFormData({ ...formData, shippingInfo: e.target.value })}
                placeholder="Shipping details, dimensions, weight, etc."
                data-testid="textarea-shipping"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <Button type="button" variant="outline" onClick={onClose} data-testid="button-cancel">
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createProductMutation.isPending}
              data-testid="button-save-product"
            >
              {createProductMutation.isPending 
                ? "Saving..." 
                : product 
                  ? "Update Product" 
                  : "Add Product"
              }
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
