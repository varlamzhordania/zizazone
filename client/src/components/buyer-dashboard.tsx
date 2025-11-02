import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ShoppingCart, 
  Package, 
  Truck, 
  Star,
  Plus,
  Eye,
  Search
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { User } from "@shared/schema";

interface BuyerDashboardProps {
  user: User;
}

export default function BuyerDashboard({ user }: BuyerDashboardProps) {
  const [activeTab, setActiveTab] = useState("products");
  const [cart, setCart] = useState<any[]>([]);
  const { toast } = useToast();

  // Fetch all products
  const { data: products = [], isLoading: productsLoading } = useQuery<any[]>({
    queryKey: ["/api/products"],
  });

  // Fetch buyer's orders
  const { data: orders = [], isLoading: ordersLoading } = useQuery<any[]>({
    queryKey: ["/api/orders"],
  });

  const createOrderMutation = useMutation({
    mutationFn: async (productId: string) => {
      const res = await apiRequest("POST", "/api/orders", { productId, quantity: 1 });
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Order created",
        description: "Your order has been placed successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Order failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-warning text-warning-foreground",
      paid: "bg-success text-success-foreground", 
      shipped: "bg-primary text-primary-foreground",
      delivered: "bg-success text-success-foreground",
      cancelled: "bg-destructive text-destructive-foreground",
    };
    return colors[status] || "bg-secondary text-secondary-foreground";
  };

  const navigation = [
    { id: "products", label: "Browse Products", icon: Package },
    { id: "orders", label: "My Orders", icon: ShoppingCart, count: orders.length },
    { id: "tracking", label: "Track Shipments", icon: Truck },
  ];

  return (
    <>
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r border-border min-h-screen p-6">
        <nav className="space-y-2">
          <div className="mb-6">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Shopping
            </h3>
            {navigation.map((item) => {
              const IconComponent = item.icon;
              return (
                <Button
                  key={item.id}
                  variant={activeTab === item.id ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setActiveTab(item.id)}
                  data-testid={`nav-${item.id}`}
                >
                  <IconComponent className="w-4 h-4 mr-3" />
                  <span>{item.label}</span>
                  {item.count !== undefined && (
                    <Badge variant="secondary" className="ml-auto">
                      {item.count}
                    </Badge>
                  )}
                </Button>
              );
            })}
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        {activeTab === "products" && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-foreground">Browse Products</h2>
                <p className="text-muted-foreground mt-2">Discover amazing products from our suppliers worldwide.</p>
              </div>
            </div>

            {/* Filters */}
            <Card className="mb-8">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <Input 
                      placeholder="Search products..." 
                      className="w-full"
                      data-testid="input-product-search"
                    />
                  </div>
                  <div>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="electronics">Electronics</SelectItem>
                        <SelectItem value="clothing">Clothing</SelectItem>
                        <SelectItem value="home">Home & Garden</SelectItem>
                        <SelectItem value="sports">Sports & Outdoors</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Price Range" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0-50">$0 - $50</SelectItem>
                        <SelectItem value="50-100">$50 - $100</SelectItem>
                        <SelectItem value="100-200">$100 - $200</SelectItem>
                        <SelectItem value="200+">$200+</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Button className="w-full">
                      <Search className="w-4 h-4 mr-2" />
                      Search
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {productsLoading ? (
                <p className="text-muted-foreground">Loading products...</p>
              ) : products.map((product) => (
                <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  {product.images && product.images[0] && (
                    <div className="aspect-video bg-muted">
                      <img 
                        src={product.images[0]} 
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-foreground mb-2">{product.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{product.category}</p>
                    {product.description && (
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                        {product.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-2xl font-bold text-foreground">${product.price}</span>
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 fill-current text-yellow-400" />
                        <span className="text-sm text-muted-foreground">4.5</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Button 
                        className="w-full" 
                        onClick={() => createOrderMutation.mutate(product.id)}
                        disabled={createOrderMutation.isPending}
                        data-testid={`button-buy-${product.id}`}
                      >
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        {createOrderMutation.isPending ? "Processing..." : "Buy Now"}
                      </Button>
                      <Button variant="outline" className="w-full" data-testid={`button-view-${product.id}`}>
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {products.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No Products Available</h3>
                  <p className="text-muted-foreground">Check back later for new products.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "orders" && (
          <div>
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-foreground">My Orders</h2>
              <p className="text-muted-foreground mt-2">Track and manage your purchases.</p>
            </div>

            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b border-border">
                      <tr>
                        <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Order ID</th>
                        <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Product</th>
                        <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Quantity</th>
                        <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Amount</th>
                        <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Status</th>
                        <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Date</th>
                        <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order.id} className="border-b border-border">
                          <td className="py-4 px-6 font-medium text-foreground">
                            #{order.id.slice(0, 8)}
                          </td>
                          <td className="py-4 px-6 text-foreground">
                            Product #{order.productId.slice(0, 8)}
                          </td>
                          <td className="py-4 px-6 text-muted-foreground">{order.quantity}</td>
                          <td className="py-4 px-6 text-foreground font-semibold">${order.totalAmount}</td>
                          <td className="py-4 px-6">
                            <Badge className={getStatusColor(order.status)}>
                              {order.status}
                            </Badge>
                          </td>
                          <td className="py-4 px-6 text-muted-foreground">
                            {new Date(order.createdAt!).toLocaleDateString()}
                          </td>
                          <td className="py-4 px-6">
                            <Button variant="outline" size="sm" data-testid={`button-view-order-${order.id}`}>
                              <Eye className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {orders.length === 0 && (
                    <div className="text-center py-12">
                      <ShoppingCart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-foreground mb-2">No Orders Yet</h3>
                      <p className="text-muted-foreground">Start shopping to see your orders here.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "tracking" && (
          <div>
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-foreground">Track Shipments</h2>
              <p className="text-muted-foreground mt-2">Follow your orders through the global supply chain.</p>
            </div>
            <div className="text-center py-12">
              <Truck className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Shipment Tracking</h3>
              <p className="text-muted-foreground">Detailed tracking information will be displayed here.</p>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
