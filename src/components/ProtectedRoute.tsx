import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth, Role } from "@/context/AuthContext";
import { Shield } from "lucide-react";

interface Props {
  children: ReactNode;
  roles?: Role[];
}

const ProtectedRoute = ({ children, roles }: Props) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Shield className="h-10 w-10 animate-pulse text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/auth" replace />;

  if (roles && user && !roles.includes(user.role)) {
    if (user.role === "parent") return <Navigate to="/parent-dashboard" replace />;
    if (user.role === "child") return <Navigate to="/child-dashboard" replace />;
    return <Navigate to="/profile" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
