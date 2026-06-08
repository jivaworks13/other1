import { Link, useNavigate } from "@tanstack/react-router";
import { Leaf, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";

const roleHome: Record<string, string> = {
  donor: "/dashboard/donor",
  ngo: "/dashboard/ngo",
  volunteer: "/dashboard/volunteer",
  admin: "/dashboard/admin",
};

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="text-base">Zero Waste Connect</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <Link to="/" hash="features" className="text-sm text-muted-foreground hover:text-foreground">Features</Link>
          <Link to="/" hash="impact" className="text-sm text-muted-foreground hover:text-foreground">Impact</Link>
          <Link to="/" hash="about" className="text-sm text-muted-foreground hover:text-foreground">About</Link>
          <Link to="/" hash="contact" className="text-sm text-muted-foreground hover:text-foreground">Contact</Link>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Button variant="ghost" onClick={() => navigate({ to: roleHome[user.role] as any })}>
                Dashboard
              </Button>
              <Button variant="outline" onClick={() => { logout(); navigate({ to: "/" }); }}>
                <LogOut className="mr-2 h-4 w-4" /> Log out
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => navigate({ to: "/login" })}>Log in</Button>
              <Button onClick={() => navigate({ to: "/register" })}>Get started</Button>
            </>
          )}
        </div>

        <button className="md:hidden" onClick={() => setOpen(o => !o)} aria-label="Toggle menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border/60 bg-background md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 p-4">
            <Link to="/" hash="features" onClick={() => setOpen(false)} className="py-2">Features</Link>
            <Link to="/" hash="impact" onClick={() => setOpen(false)} className="py-2">Impact</Link>
            <Link to="/" hash="about" onClick={() => setOpen(false)} className="py-2">About</Link>
            <Link to="/" hash="contact" onClick={() => setOpen(false)} className="py-2">Contact</Link>
            {user ? (
              <Button onClick={() => { setOpen(false); navigate({ to: roleHome[user.role] as any }); }}>Dashboard</Button>
            ) : (
              <>
                <Button variant="outline" onClick={() => { setOpen(false); navigate({ to: "/login" }); }}>Log in</Button>
                <Button onClick={() => { setOpen(false); navigate({ to: "/register" }); }}>Get started</Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}