import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Building } from "lucide-react";

const workingDays = [
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
];

export default function CompanyProfile() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: company, isLoading } = useQuery({
    queryKey: ["/api/company"],
  });

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    website: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    description: "",
    workingHours: {} as Record<string, { open: string; close: string; closed: boolean }>,
  });

  // Initialize form data when company data is loaded
  useState(() => {
    if (company) {
      setFormData({
        name: company.name || "",
        email: company.email || "",
        phone: company.phone || "",
        website: company.website || "",
        address: company.address || "",
        city: company.city || "",
        state: company.state || "",
        zipCode: company.zipCode || "",
        description: company.description || "",
        workingHours: company.workingHours || {},
      });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await fetch("/api/company", {
        method: "POST",
        body: data,
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Failed to update company profile");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/company"] });
      toast({
        title: "Success",
        description: "Company profile updated successfully",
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const formDataObj = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (key === "workingHours") {
        formDataObj.append(key, JSON.stringify(value));
      } else {
        formDataObj.append(key, value as string);
      }
    });

    const logoInput = document.getElementById("logo") as HTMLInputElement;
    if (logoInput?.files?.[0]) {
      formDataObj.append("logo", logoInput.files[0]);
    }

    updateMutation.mutate(formDataObj);
  };

  const handleWorkingHoursChange = (day: string, field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      workingHours: {
        ...prev.workingHours,
        [day]: {
          ...prev.workingHours[day],
          [field]: value,
        },
      },
    }));
  };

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
              <Building className="mr-3 h-6 w-6" />
              Company Profile
            </h1>
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Business Information</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                    {/* Company Logo */}
                    <div className="sm:col-span-6">
                      <Label htmlFor="logo">Company Logo</Label>
                      <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                        <div className="space-y-1 text-center">
                          <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          <div className="flex text-sm text-gray-600">
                            <label htmlFor="logo" className="relative cursor-pointer bg-white rounded-md font-medium text-primary hover:text-blue-500">
                              <span>Upload a file</span>
                              <input id="logo" name="logo" type="file" className="sr-only" accept="image/*" data-testid="input-logo" />
                            </label>
                            <p className="pl-1">or drag and drop</p>
                          </div>
                          <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                        </div>
                      </div>
                    </div>

                    {/* Company Name */}
                    <div className="sm:col-span-4">
                      <Label htmlFor="name">Company Name</Label>
                      <Input
                        id="name"
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Your Company Name"
                        data-testid="input-company-name"
                      />
                    </div>

                    {/* Phone Number */}
                    <div className="sm:col-span-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+1 (555) 123-4567"
                        data-testid="input-phone"
                      />
                    </div>

                    {/* Email */}
                    <div className="sm:col-span-3">
                      <Label htmlFor="email">Business Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="contact@company.com"
                        data-testid="input-email"
                      />
                    </div>

                    {/* Website */}
                    <div className="sm:col-span-3">
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        type="url"
                        value={formData.website}
                        onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                        placeholder="https://www.company.com"
                        data-testid="input-website"
                      />
                    </div>

                    {/* Address */}
                    <div className="sm:col-span-6">
                      <Label htmlFor="address">Business Address</Label>
                      <Input
                        id="address"
                        type="text"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        placeholder="123 Business Street"
                        data-testid="input-address"
                      />
                    </div>

                    {/* City, State, ZIP */}
                    <div className="sm:col-span-2">
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        type="text"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        placeholder="New York"
                        data-testid="input-city"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <Label htmlFor="state">State / Province</Label>
                      <Input
                        id="state"
                        type="text"
                        value={formData.state}
                        onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                        placeholder="NY"
                        data-testid="input-state"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <Label htmlFor="zipCode">ZIP / Postal Code</Label>
                      <Input
                        id="zipCode"
                        type="text"
                        value={formData.zipCode}
                        onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                        placeholder="10001"
                        data-testid="input-zip"
                      />
                    </div>

                    {/* Working Hours */}
                    <div className="sm:col-span-6">
                      <Label className="text-sm font-medium text-gray-700 mb-3 block">Working Hours</Label>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {workingDays.map((day) => (
                          <div key={day} className="flex items-center justify-between p-3 border border-gray-200 rounded-md">
                            <span className="text-sm font-medium text-gray-900">{day}</span>
                            <div className="flex items-center space-x-2">
                              <input
                                type="time"
                                className="text-sm border-gray-300 rounded-md"
                                value={formData.workingHours[day]?.open || "09:00"}
                                onChange={(e) => handleWorkingHoursChange(day, "open", e.target.value)}
                                data-testid={`input-${day.toLowerCase()}-open`}
                              />
                              <span className="text-gray-500">-</span>
                              <input
                                type="time"
                                className="text-sm border-gray-300 rounded-md"
                                value={formData.workingHours[day]?.close || "18:00"}
                                onChange={(e) => handleWorkingHoursChange(day, "close", e.target.value)}
                                data-testid={`input-${day.toLowerCase()}-close`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* About Business */}
                    <div className="sm:col-span-6">
                      <Label htmlFor="description">About Your Business</Label>
                      <Textarea
                        id="description"
                        rows={4}
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Tell customers about your business..."
                        data-testid="textarea-description"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button 
                      type="submit" 
                      disabled={updateMutation.isPending}
                      data-testid="button-save-profile"
                    >
                      {updateMutation.isPending ? "Saving..." : "Save Profile"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
