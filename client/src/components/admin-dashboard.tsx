import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  Users, 
  Package, 
  ShoppingBag, 
  TrendingUp, 
  Settings,
  BarChart3,
  Shield,
  AlertTriangle,
  Activity,
  UserPlus,
  Store,
  Gavel,
  Truck,
  Ship,
  Building,
  Handshake,
  ShoppingCart
} from "lucide-react";
import type { User } from "@shared/schema";

interface AdminDashboardProps {
  user: User;
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [showAddUser, setShowAddUser] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string>("");
  const { toast } = useToast();

  // Fetch all users for admin overview
  const { data: allUsers = [], isLoading: usersLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/users"],
    enabled: false // Will be enabled when we add admin API routes
  });

  // Fetch all products for admin overview
  const { data: allProducts = [], isLoading: productsLoading } = useQuery<any[]>({
    queryKey: ["/api/products"],
  });

  // Fetch all orders for admin overview
  const { data: allOrders = [], isLoading: ordersLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/orders"],
    enabled: false // Will be enabled when we add admin API routes
  });

  // Create user mutation for admin
  const createUserMutation = useMutation({
    mutationFn: async (userData: any) => {
      const res = await apiRequest("POST", "/api/admin/users", userData);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "User created successfully",
        description: "The new user has been added to the platform.",
      });
      setShowAddUser(false);
      setSelectedRole("");
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create user",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const roles = [
    { id: "supplier", name: "Supplier", description: "Manufacturers & Wholesalers", icon: Store },
    { id: "overseas_custom_agent", name: "Overseas Custom Agent", description: "Origin Customs", icon: Gavel },
    { id: "overseas_shipping_agent", name: "Overseas Shipping Agent", description: "Origin Transport", icon: Truck },
    { id: "shipping_company", name: "Shipping Company", description: "International Freight", icon: Ship },
    { id: "local_custom_agent", name: "Local Custom Agent", description: "Destination Customs", icon: Building },
    { id: "local_shipping_company", name: "Local Shipping Company", description: "Local Delivery", icon: Truck },
    { id: "local_partner", name: "Local Partner", description: "Final Mile Delivery", icon: Handshake },
    { id: "buyer", name: "Buyer", description: "End Customers", icon: ShoppingCart },
  ];

  const handleCreateUser = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    if (!selectedRole) {
      toast({
        title: "Role required",
        description: "Please select a role for the user.",
        variant: "destructive",
      });
      return;
    }

    createUserMutation.mutate({
      email: formData.get("email") as string,
      password: formData.get("password") as string,
      username: formData.get("username") as string,
      fullName: formData.get("fullName") as string,
      role: selectedRole,
      phone: formData.get("phone") as string,
      address: formData.get("address") as string,
    });
  };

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
    { id: "overview", label: "System Overview", icon: BarChart3 },
    { id: "users", label: "User Management", icon: Users, count: allUsers.length },
    { id: "products", label: "Product Management", icon: Package, count: allProducts.length },
    { id: "orders", label: "Order Monitoring", icon: ShoppingBag, count: allOrders.length },
    { id: "analytics", label: "Analytics", icon: TrendingUp },
    { id: "settings", label: "System Settings", icon: Settings },
  ];

  // Mock statistics for now - in a real app these would come from API
  const stats = {
    totalUsers: 25,
    totalProducts: allProducts.length,
    totalOrders: 142,
    revenue: 45670.50,
    activeUsers: 18,
    pendingOrders: 12
  };

  return (
    <>
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r border-border min-h-screen p-6">
        <nav className="space-y-2">
          <div className="mb-6">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Administration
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
        {activeTab === "overview" && (
          <div>
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">System Overview</h1>
              <p className="text-muted-foreground">Monitor and manage the zizazoom platform</p>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card data-testid="metric-users">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalUsers}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.activeUsers} active users
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="metric-products">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Products</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalProducts}</div>
                  <p className="text-xs text-muted-foreground">
                    Products in catalog
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="metric-orders">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                  <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalOrders}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.pendingOrders} pending
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="metric-revenue">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${stats.revenue.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    Total platform revenue
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* System Status */}
            <Card className="mb-6" data-testid="system-status">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="w-5 h-5" />
                  <span>System Status</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Database</span>
                    <Badge variant="outline" className="bg-success/10 text-success">
                      ● Online
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Payment System</span>
                    <Badge variant="outline" className="bg-warning/10 text-warning">
                      ● Configuring
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>WebSocket Service</span>
                    <Badge variant="outline" className="bg-success/10 text-success">
                      ● Online
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "users" && (
          <div>
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">User Management</h1>
                <p className="text-muted-foreground">Manage platform users and their roles</p>
              </div>
              <Button onClick={() => setShowAddUser(true)} data-testid="button-add-user">
                <UserPlus className="w-4 h-4 mr-2" />
                Add New User
              </Button>
            </div>

            {!showAddUser ? (
              <Card data-testid="users-table">
                <CardHeader>
                  <CardTitle>All Users</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Input placeholder="Search users..." className="max-w-sm" data-testid="input-search-users" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <Users className="w-12 h-12 mx-auto mb-4" />
                    <p>User management API endpoints need to be implemented.</p>
                    <p className="text-sm">This will show a list of all registered users with their roles and status.</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card data-testid="add-user-form">
                <CardHeader>
                  <CardTitle>Add New User</CardTitle>
                  <p className="text-muted-foreground">Create a new user account with specified role</p>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateUser} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          placeholder="user@example.com"
                          required
                          data-testid="input-email"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input
                          id="password"
                          name="password"
                          type="password"
                          placeholder="Secure password"
                          required
                          data-testid="input-password"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input
                          id="username"
                          name="username"
                          placeholder="username123"
                          required
                          data-testid="input-username"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input
                          id="fullName"
                          name="fullName"
                          placeholder="John Doe"
                          required
                          data-testid="input-fullname"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          name="phone"
                          placeholder="+1 (555) 123-4567"
                          required
                          data-testid="input-phone"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="address">Address</Label>
                        <Input
                          id="address"
                          name="address"
                          placeholder="123 Main St, City, Country"
                          required
                          data-testid="input-address"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label className="text-base font-semibold">Select User Role</Label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {roles.map((role) => {
                          const IconComponent = role.icon;
                          return (
                            <div
                              key={role.id}
                              className={`p-4 border rounded-lg cursor-pointer transition-all hover:border-primary ${
                                selectedRole === role.id ? 'border-primary bg-accent' : 'border-border'
                              }`}
                              onClick={() => setSelectedRole(role.id)}
                              data-testid={`role-${role.id}`}
                            >
                              <IconComponent className="w-6 h-6 text-primary mb-2 mx-auto" />
                              <h3 className="font-medium text-xs text-center mb-1">{role.name}</h3>
                              <p className="text-xs text-muted-foreground text-center">{role.description}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex space-x-4">
                      <Button
                        type="submit"
                        disabled={createUserMutation.isPending}
                        data-testid="button-submit-user"
                      >
                        {createUserMutation.isPending ? "Creating..." : "Create User"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowAddUser(false);
                          setSelectedRole("");
                        }}
                        data-testid="button-cancel-user"
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {activeTab === "products" && (
          <div>
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">Product Management</h1>
              <p className="text-muted-foreground">Monitor and manage all products on the platform</p>
            </div>

            <Card data-testid="products-overview">
              <CardHeader>
                <CardTitle>Product Overview</CardTitle>
              </CardHeader>
              <CardContent>
                {productsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  </div>
                ) : allProducts.length > 0 ? (
                  <div className="space-y-4">
                    {allProducts.slice(0, 5).map((product: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h4 className="font-medium">{product.name || `Product #${index + 1}`}</h4>
                          <p className="text-sm text-muted-foreground">{product.category || 'No category'}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${product.price || '0.00'}</p>
                          <Badge variant={product.availability ? "default" : "secondary"}>
                            {product.availability ? 'Available' : 'Unavailable'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                    {allProducts.length > 5 && (
                      <p className="text-center text-muted-foreground">
                        And {allProducts.length - 5} more products...
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No products found</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "orders" && (
          <div>
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">Order Monitoring</h1>
              <p className="text-muted-foreground">Monitor all orders across the platform</p>
            </div>

            <Card data-testid="orders-monitoring">
              <CardHeader>
                <CardTitle>Recent Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <ShoppingBag className="w-12 h-12 mx-auto mb-4" />
                  <p>Order monitoring API endpoints need to be implemented.</p>
                  <p className="text-sm">This will show all orders across the platform with real-time updates.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "analytics" && (
          <div>
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">Platform Analytics</h1>
              <p className="text-muted-foreground">View platform performance and usage statistics</p>
            </div>

            <Card data-testid="analytics-overview">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5" />
                  <span>Analytics Dashboard</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart3 className="w-12 h-12 mx-auto mb-4" />
                  <p>Analytics features are coming soon.</p>
                  <p className="text-sm">This will include charts for user growth, revenue trends, and platform usage.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "settings" && (
          <div>
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">System Settings</h1>
              <p className="text-muted-foreground">Configure platform settings and preferences</p>
            </div>

            <div className="space-y-6">
              <Card data-testid="payment-settings">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Shield className="w-5 h-5" />
                    <span>Payment Configuration</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span>Stripe Integration</span>
                      <Badge variant="outline" className="bg-warning/10 text-warning">
                        ● Not Configured
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Configure your Stripe API keys to enable payment processing.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="security-settings">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5" />
                    <span>Security Settings</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-4 text-muted-foreground">
                    <p>Security configuration options will be available here.</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>
    </>
  );
}