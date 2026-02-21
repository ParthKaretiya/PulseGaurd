import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { NavLink as ALink } from "@/components/NavLink";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Shield, Menu, X, User, LogOut } from "lucide-react";
import { useEffect, useState } from "react";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardLink = user?.role === "parent"
    ? "/parent-dashboard"
    : user?.role === "child"
      ? "/child-dashboard"
      : "/profile";

  const dashboardLabel = user?.role === "parent"
    ? "Dashboard"
    : user?.role === "child"
      ? "My Dashboard"
      : "Profile";

  const navLinks = isAuthenticated
    ? [
        { to: "/", label: "Home" },
        { to: "/scanner", label: "Scanner" },
        { to: "/history", label: "History" },
        { to: "/family", label: "Family" },
      ]
    : [{ to: "/", label: "Home" }];

  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 2);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className={`sticky top-0 z-50 border-b border-border backdrop-blur ${scrolled ? "bg-card/90 shadow-sm supports-[backdrop-filter]:bg-card/70" : "bg-card/80 supports-[backdrop-filter]:bg-card/60"}`}>
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
          <Shield className="h-6 w-6 text-primary" />
          <span className="text-gradient-primary">PulseGuard</span>
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((l) => (
            <ALink
              key={l.to}
              to={l.to}
              className="group relative px-3 py-2 rounded-md text-sm font-medium text-foreground/80 hover:text-foreground transition-all hover:-translate-y-0.5 after:absolute after:left-3 after:bottom-1 after:h-0.5 after:w-0 after:bg-primary after:rounded-full after:transition-all group-hover:after:w-[calc(100%-1.5rem)]"
              activeClassName="text-foreground bg-accent/60 after:w-[calc(100%-1.5rem)]"
            >
              {l.label}
            </ALink>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-2">
          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  {user?.name}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => navigate(dashboardLink)}>
                  <User className="mr-2 h-4 w-4" />
                  {dashboardLabel}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button size="sm" onClick={() => navigate("/auth")}>Login</Button>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 pb-4 pt-2 space-y-1">
          {navLinks.map((l) => (
            <ALink
              key={l.to}
              to={l.to}
              onClick={() => setMobileOpen(false)}
              className="group block rounded-md px-3 py-2 text-sm font-medium text-foreground/80 hover:text-foreground hover:bg-accent transition-colors"
              activeClassName="text-foreground bg-accent"
            >
              {l.label}
            </ALink>
          ))}
          {isAuthenticated ? (
            <>
              <Link
                to={dashboardLink}
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent"
              >
                {dashboardLabel}
              </Link>
              <button
                onClick={() => { logout(); setMobileOpen(false); }}
                className="block w-full text-left rounded-md px-3 py-2 text-sm font-medium text-destructive hover:bg-accent"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              onClick={() => setMobileOpen(false)}
              className="block rounded-md px-3 py-2 text-sm font-medium text-primary hover:bg-accent"
            >
              Login
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
