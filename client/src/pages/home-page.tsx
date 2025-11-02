import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import Dashboard from "./dashboard.tsx";

export default function HomePage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  if (!user) {
    setLocation("/auth");
    return <div></div>;
  }

  return <Dashboard />;
}
