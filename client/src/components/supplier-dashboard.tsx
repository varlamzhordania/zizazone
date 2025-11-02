import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Package, 
  ShoppingBag, 
  Truck, 
  DollarSign, 
  Plus,
  Eye,
  Edit,
  MoreVertical
} from "lucide-react";
import type { User } from "@shared/schema";
import ProductUploadModal from "./product-upload-modal.tsx";

interface SupplierDashboardProps {
  user: User;
}

export default function SupplierDashboard({ user }: SupplierDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [showProductUpload, setShowProductUpload] = useState(false);

  // Fetch supplier's products
  const { data: products = [], isLoading: productsLoading } = useQuery<any[]>({
    queryKey: ["/api/products"],
  });

  // Fetch supplier's orders  
  const { data: orders = [], isLoading: ordersLoading } = useQuery<any[]>({
    queryKey: ["/api/orders"],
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
    { id: "overview", label: "Overview", icon: Package },
    { id: "products", label: "Products", icon: Package, count: products.length },
    { id: "orders", label: "Orders", icon: ShoppingBag, count: orders.length },
    { id: "shipments", label: "Shipments", icon: Truck },
  ];

  return (
    <>
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r border-border min-h-screen p-6">
        <nav className="space-y-2">
          <div className="mb-6">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Main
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
              <h2 className="text-3xl font-bold text-foreground">Welcome back, {user.fullName.split(' ')[0]}!</h2>
              <p className="text-muted-foreground mt-2">Here's what's happening with your business today.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">Total Products</p>
                      <p className="text-2xl font-bold text-foreground">{products.length}</p>
                    </div>
                    <Package className="w-8 h-8 text-primary" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">Active Orders</p>
                      <p className="text-2xl font-bold text-foreground">
                        {orders.filter(o => ['pending', 'paid'].includes(o.status)).length}
                      </p>
                    </div>
                    <ShoppingBag className="w-8 h-8 text-warning" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">In Transit</p>
                      <p className="text-2xl font-bold text-foreground">
                        {orders.filter(o => o.status === 'shipped').length}
                      </p>
                    </div>
                    <Truck className="w-8 h-8 text-success" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">Revenue</p>
                      <p className="text-2xl font-bold text-foreground">
                        ${orders.reduce((sum, o) => sum + parseFloat(o.totalAmount || '0'), 0).toFixed(2)}
                      </p>
                    </div>
                    <DollarSign className="w-8 h-8 text-primary" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Orders */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {ordersLoading ? (
                    <p className="text-muted-foreground">Loading orders...</p>
                  ) : orders.slice(0, 5).map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                          <ShoppingBag className="w-5 h-5 text-primary-foreground" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">Order #{order.id.slice(0, 8)}</p>
                          <p className="text-sm text-muted-foreground">Quantity: {order.quantity}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-foreground">${order.totalAmount}</p>
                        <Badge className={getStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {orders.length === 0 && (
                    <p className="text-muted-foreground text-center py-8">No orders yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "products" && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-foreground">Products</h2>
                <p className="text-muted-foreground mt-2">Manage your product catalog and inventory.</p>
              </div>
              <Button onClick={() => setShowProductUpload(true)} data-testid="button-add-product">
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </Button>
            </div>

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
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-foreground">{product.name}</h3>
                      <Badge className={product.availability ? "bg-success text-success-foreground" : "bg-secondary"}>
                        {product.availability ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    {product.description && (
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                        {product.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xl font-bold text-foreground">${product.price}</span>
                      <span className="text-sm text-muted-foreground">
                        Stock: {product.stockQuantity || 0}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button size="sm" className="flex-1" data-testid={`button-edit-product-${product.id}`}>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                      <Button variant="outline" size="sm">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {products.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No Products Yet</h3>
                  <p className="text-muted-foreground mb-4">Start by adding your first product to the catalog.</p>
                  <Button onClick={() => setShowProductUpload(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Product
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "orders" && (
          <div>
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-foreground">Orders</h2>
              <p className="text-muted-foreground mt-2">Manage and track your customer orders.</p>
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
                      <ShoppingBag className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-foreground mb-2">No Orders Yet</h3>
                      <p className="text-muted-foreground">Orders will appear here when customers purchase your products.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "shipments" && (
          <div>
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-foreground">Shipments</h2>
              <p className="text-muted-foreground mt-2">Track your shipments through the global supply chain.</p>
            </div>
            <div className="text-center py-12">
              <Truck className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Shipment Tracking</h3>
              <p className="text-muted-foreground">Detailed shipment tracking will be available here.</p>
            </div>
          </div>
        )}
      </main>

      <ProductUploadModal 
        open={showProductUpload} 
        onClose={() => setShowProductUpload(false)}
      />
    </>
  );
}
