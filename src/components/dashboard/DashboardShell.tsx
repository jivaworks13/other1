import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Leaf, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";

export interface NavItem { to: string; label: string; icon: LucideIcon }

export function DashboardShell({ title, nav, children }: { title: string; nav: NavItem[]; children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: s => s.location.pathname });

  return (
    <div className="min-h-screen bg-background">
      <div className="grid md:grid-cols-[260px_1fr]">
        <aside className="hidden border-r border-border bg-sidebar md:block">
          <div className="sticky top-0 flex h-screen flex-col">
            <Link to="/" className="flex items-center gap-2 border-b border-sidebar-border px-5 py-4 font-semibold">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground"><Leaf className="h-5 w-5" /></span>
              Zero Waste
            </Link>
            <div className="px-3 py-2 text-xs uppercase tracking-wider text-muted-foreground">{title}</div>
            <nav className="flex-1 space-y-1 px-3">
              {nav.map((n) => {
                const active = pathname === n.to;
                return (
                  <Link
                    key={n.to} to={n.to as any}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                      active ? "bg-primary text-primary-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent"
                    }`}
                  >
                    <n.icon className="h-4 w-4" />{n.label}
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-sidebar-border p-3">
              <div className="px-2 py-2 text-sm">
                <div className="font-medium">{user?.name}</div>
                <div className="text-xs text-muted-foreground capitalize">{user?.role}</div>
              </div>
              <Button variant="outline" className="w-full" onClick={() => { logout(); navigate({ to: "/" }); }}>
                <LogOut className="mr-2 h-4 w-4" /> Sign out
              </Button>
            </div>
          </div>
        </aside>

        <main className="min-h-screen">
          <div className="border-b border-border bg-background/80 px-6 py-4 backdrop-blur md:hidden">
            <div className="flex items-center justify-between">
              <Link to="/" className="flex items-center gap-2 font-semibold">
                <Leaf className="h-5 w-5 text-primary" /> Zero Waste
              </Link>
              <Button variant="ghost" size="sm" onClick={() => { logout(); navigate({ to: "/" }); }}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {nav.map(n => (
                <Link key={n.to} to={n.to as any} className="whitespace-nowrap rounded-full border border-border px-3 py-1 text-xs">
                  {n.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="mx-auto max-w-6xl px-6 py-8">{children}</div>
        </main>
      </div>
    </div>
  );
}