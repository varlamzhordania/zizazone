import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Store, 
  Gavel, 
  Truck, 
  Ship, 
  Building, 
  Package, 
  Handshake, 
  ShoppingCart,
  CheckCircle,
  Shield
} from "lucide-react";

export default function AuthPage() {
  const { user, loginMutation, registerMutation } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedRole, setSelectedRole] = useState<string>("");

  // Redirect if already authenticated
  if (user) {
    setLocation("/");
    return null;
  }

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    loginMutation.mutate({
      email: formData.get("email") as string,
      password: formData.get("password") as string,
    });
  };

  const handleRegister = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    if (!selectedRole) {
      alert("Please select a role");
      return;
    }

    registerMutation.mutate({
      email: formData.get("email") as string,
      password: formData.get("password") as string,
      username: formData.get("username") as string,
      fullName: formData.get("fullName") as string,
      role: selectedRole as any,
      phone: formData.get("phone") as string,
      address: formData.get("address") as string,
    });
  };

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

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary to-primary/80 text-primary-foreground p-12 items-center">
        <div className="max-w-md">
          <h1 className="text-4xl font-bold mb-6">zizazoom</h1>
          <p className="text-xl mb-8 opacity-90">Global Logistics & E-commerce Platform</p>
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-5 h-5" />
              <span>Multi-role supply chain management</span>
            </div>
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-5 h-5" />
              <span>Real-time shipment tracking</span>
            </div>
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-5 h-5" />
              <span>Integrated payment processing</span>
            </div>
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-5 h-5" />
              <span>Global customs clearance</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Auth Forms */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="max-w-2xl w-full">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8">
              <TabsTrigger value="login" data-testid="tab-login">Sign In</TabsTrigger>
              <TabsTrigger value="register" data-testid="tab-register">Register</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <Card>
                <CardHeader className="text-center">
                  <CardTitle className="text-2xl">Welcome Back</CardTitle>
                  <p className="text-muted-foreground">Sign in to your zizazoom account</p>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email">Email Address</Label>
                      <Input
                        id="login-email"
                        name="email"
                        type="email"
                        placeholder="Enter your email"
                        required
                        data-testid="input-login-email"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="login-password">Password</Label>
                      <Input
                        id="login-password"
                        name="password"
                        type="password"
                        placeholder="Enter your password"
                        required
                        data-testid="input-login-password"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Checkbox id="remember" />
                        <Label htmlFor="remember" className="text-sm">Remember me</Label>
                      </div>
                      <Button variant="link" className="px-0" type="button">
                        Forgot password?
                      </Button>
                    </div>
                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={loginMutation.isPending}
                      data-testid="button-login"
                    >
                      {loginMutation.isPending ? "Signing In..." : "Sign In"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="register">
              <Card>
                <CardHeader className="text-center">
                  <CardTitle className="text-2xl">Join zizazoom</CardTitle>
                  <p className="text-muted-foreground">Select your role and create your account</p>
                </CardHeader>
                <CardContent>
                  {/* Role Selection */}
                  <div className="mb-6">
                    <Label className="text-base font-semibold mb-4 block">Select Your Role</Label>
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

                  {/* Registration Form */}
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name *</Label>
                        <Input
                          id="fullName"
                          name="fullName"
                          placeholder="Enter your full name"
                          required
                          data-testid="input-fullName"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="username">Username *</Label>
                        <Input
                          id="username"
                          name="username"
                          placeholder="Choose a username"
                          required
                          data-testid="input-username"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="register-email">Email Address *</Label>
                        <Input
                          id="register-email"
                          name="email"
                          type="email"
                          placeholder="Enter your email"
                          required
                          data-testid="input-register-email"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          name="phone"
                          type="tel"
                          placeholder="+1 (555) 123-4567"
                          data-testid="input-phone"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="register-password">Password *</Label>
                      <Input
                        id="register-password"
                        name="password"
                        type="password"
                        placeholder="Create a strong password"
                        required
                        data-testid="input-register-password"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address">Business Address</Label>
                      <Textarea
                        id="address"
                        name="address"
                        placeholder="Enter your business address"
                        rows={3}
                        data-testid="input-address"
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox id="terms" required />
                      <Label htmlFor="terms" className="text-sm">
                        I agree to the Terms of Service and Privacy Policy
                      </Label>
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={registerMutation.isPending || !selectedRole}
                      data-testid="button-register"
                    >
                      {registerMutation.isPending ? "Creating Account..." : "Create Account"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
