import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import SupplierDashboard from "@/components/supplier-dashboard";
import BuyerDashboard from "@/components/buyer-dashboard";
import AdminDashboard from "@/components/admin-dashboard";
import { Button } from "@/components/ui/button";
import { Bell, ChevronDown } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function Dashboard() {
  const { user, logoutMutation } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [ws, setWs] = useState<WebSocket | null>(null);

  useEffect(() => {
    // Setup WebSocket connection for real-time notifications
    if (user) {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      const socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        socket.send(JSON.stringify({ type: 'auth', userId: user.id }));
      };

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'notification') {
          setNotifications(prev => [data.data, ...prev]);
        }
      };

      setWs(socket);

      return () => {
        socket.close();
      };
    }
  }, [user]);

  if (!user) return <div></div>;

  const getUserInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getRoleDisplayName = (role: string) => {
    const roleMap: Record<string, string> = {
      admin: "Admin Dashboard",
      supplier: "Supplier Dashboard",
      buyer: "Buyer Dashboard",
      overseas_custom_agent: "Overseas Customs Dashboard",
      overseas_shipping_agent: "Overseas Shipping Dashboard",
      shipping_company: "Shipping Company Dashboard",
      local_custom_agent: "Local Customs Dashboard",
      local_shipping_company: "Local Shipping Dashboard",
      local_partner: "Local Partner Dashboard",
    };
    return roleMap[role] || "Dashboard";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <nav className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold text-primary">zizazoom</h1>
            <div className="hidden md:flex items-center space-x-2 bg-secondary px-3 py-1 rounded-full">
              <span className="w-2 h-2 bg-primary rounded-full"></span>
              <span className="text-sm font-medium text-secondary-foreground">
                {getRoleDisplayName(user.role)}
              </span>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <div className="relative">
              <Button variant="ghost" size="sm" className="relative">
                <Bell className="h-4 w-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full animate-pulse" />
                )}
              </Button>
            </div>
            
            {/* User Menu */}
            <div className="flex items-center space-x-3">
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {getUserInitials(user.fullName)}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-foreground hidden md:block">
                {user.fullName}
              </span>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => logoutMutation.mutate()}
                data-testid="button-logout"
              >
                <ChevronDown className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Role-based Dashboard Content */}
      <div className="flex">
        {user.role === 'admin' && <AdminDashboard user={user} />}
        {user.role === 'supplier' && <SupplierDashboard user={user} />}
        {user.role === 'buyer' && <BuyerDashboard user={user} />}
        {/* Add other role-specific dashboards as needed */}
        {!['admin', 'supplier', 'buyer'].includes(user.role) && (
          <div className="flex-1 p-8">
            <div className="text-center py-12">
              <h2 className="text-2xl font-bold text-foreground mb-4">
                {getRoleDisplayName(user.role)}
              </h2>
              <p className="text-muted-foreground">
                Dashboard for {user.role} role is coming soon.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
