import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { CloudUpload, Plus, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface ProductUploadModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ProductUploadModal({ open, onClose }: ProductUploadModalProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    stockQuantity: "",
    description: "",
    productDimensions: { length: "", width: "", height: "", weight: "" },
    deliveryFees: { baseFee: "" },
    taxes: [{ country: "", rate: "" }],
    images: [] as string[],
    videos: [] as string[],
    features: [] as string[],
  });

  const [newFeature, setNewFeature] = useState("");

  const createProductMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/products", data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Product created",
        description: "Your product has been added to the catalog successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      onClose();
      setFormData({
        name: "",
        category: "",
        price: "",
        stockQuantity: "",
        description: "",
        productDimensions: { length: "", width: "", height: "", weight: "" },
        deliveryFees: { baseFee: "" },
        taxes: [{ country: "", rate: "" }],
        images: [],
        videos: [],
        features: [],
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create product",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const productData = {
      ...formData,
      price: parseFloat(formData.price),
      stockQuantity: parseInt(formData.stockQuantity) || 0,
      productDimensions: {
        length: parseFloat(formData.productDimensions.length) || 0,
        width: parseFloat(formData.productDimensions.width) || 0,
        height: parseFloat(formData.productDimensions.height) || 0,
        weight: parseFloat(formData.productDimensions.weight) || 0,
      },
      deliveryFees: {
        baseFee: parseFloat(formData.deliveryFees.baseFee) || 0,
      },
      taxes: formData.taxes.filter(tax => tax.country && tax.rate).map(tax => ({
        country: tax.country,
        rate: parseFloat(tax.rate),
      })),
    };

    createProductMutation.mutate(productData);
  };

  const addFeature = () => {
    if (newFeature.trim()) {
      setFormData(prev => ({
        ...prev,
        features: [...prev.features, newFeature.trim()]
      }));
      setNewFeature("");
    }
  };

  const removeFeature = (index: number) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }));
  };

  const addTaxRate = () => {
    setFormData(prev => ({
      ...prev,
      taxes: [...prev.taxes, { country: "", rate: "" }]
    }));
  };

  const updateTaxRate = (index: number, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      taxes: prev.taxes.map((tax, i) => 
        i === index ? { ...tax, [field]: value } : tax
      )
    }));
  };

  const removeTaxRate = (index: number) => {
    setFormData(prev => ({
      ...prev,
      taxes: prev.taxes.filter((_, i) => i !== index)
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Product</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-foreground">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter product name"
                  required
                  data-testid="input-product-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="electronics">Electronics</SelectItem>
                    <SelectItem value="clothing">Clothing</SelectItem>
                    <SelectItem value="home">Home & Garden</SelectItem>
                    <SelectItem value="sports">Sports & Outdoors</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price (USD) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                  placeholder="0.00"
                  required
                  data-testid="input-price"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stock">Stock Quantity</Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  value={formData.stockQuantity}
                  onChange={(e) => setFormData(prev => ({ ...prev, stockQuantity: e.target.value }))}
                  placeholder="Available quantity"
                  data-testid="input-stock"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Product Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe your product features and benefits..."
                rows={4}
                data-testid="textarea-description"
              />
            </div>
          </div>

          {/* Features */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Product Features</h3>
            <div className="flex space-x-2">
              <Input
                value={newFeature}
                onChange={(e) => setNewFeature(e.target.value)}
                placeholder="Add a product feature..."
                data-testid="input-new-feature"
              />
              <Button type="button" onClick={addFeature} data-testid="button-add-feature">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {formData.features.length > 0 && (
              <div className="space-y-2">
                {formData.features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2 bg-secondary p-2 rounded">
                    <span className="flex-1">{feature}</span>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => removeFeature(index)}
                      data-testid={`button-remove-feature-${index}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Dimensions & Shipping */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-foreground">Dimensions & Shipping</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="length">Length (cm)</Label>
                <Input
                  id="length"
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.productDimensions.length}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    productDimensions: { ...prev.productDimensions, length: e.target.value }
                  }))}
                  data-testid="input-length"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="width">Width (cm)</Label>
                <Input
                  id="width"
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.productDimensions.width}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    productDimensions: { ...prev.productDimensions, width: e.target.value }
                  }))}
                  data-testid="input-width"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="height">Height (cm)</Label>
                <Input
                  id="height"
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.productDimensions.height}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    productDimensions: { ...prev.productDimensions, height: e.target.value }
                  }))}
                  data-testid="input-height"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight">Weight (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.productDimensions.weight}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    productDimensions: { ...prev.productDimensions, weight: e.target.value }
                  }))}
                  data-testid="input-weight"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="baseFee">Base Delivery Fee (USD)</Label>
              <Input
                id="baseFee"
                type="number"
                step="0.01"
                min="0"
                value={formData.deliveryFees.baseFee}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  deliveryFees: { ...prev.deliveryFees, baseFee: e.target.value }
                }))}
                placeholder="Standard delivery fee"
                data-testid="input-base-fee"
              />
            </div>
          </div>

          {/* Taxes & Fees */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">International Taxes & Fees</h3>
              <Button type="button" variant="outline" onClick={addTaxRate} data-testid="button-add-tax">
                <Plus className="w-4 h-4 mr-2" />
                Add Country
              </Button>
            </div>
            <div className="space-y-4">
              {formData.taxes.map((tax, index) => (
                <div key={index} className="grid grid-cols-2 gap-4">
                  <Select 
                    value={tax.country} 
                    onValueChange={(value) => updateTaxRate(index, 'country', value)}
                  >
                    <SelectTrigger data-testid={`select-tax-country-${index}`}>
                      <SelectValue placeholder="Select Country" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="US">United States</SelectItem>
                      <SelectItem value="UK">United Kingdom</SelectItem>
                      <SelectItem value="EU">European Union</SelectItem>
                      <SelectItem value="JP">Japan</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex space-x-2">
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={tax.rate}
                      onChange={(e) => updateTaxRate(index, 'rate', e.target.value)}
                      placeholder="Tax %"
                      data-testid={`input-tax-rate-${index}`}
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm" 
                      onClick={() => removeTaxRate(index)}
                      data-testid={`button-remove-tax-${index}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-border">
            <Button type="button" variant="outline" onClick={onClose} data-testid="button-cancel">
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createProductMutation.isPending}
              data-testid="button-submit-product"
            >
              {createProductMutation.isPending ? "Creating..." : "Create Product"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
