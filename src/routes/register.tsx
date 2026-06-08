import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth-context";
import type { Role } from "@/lib/api";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Sign up — Zero Waste Connect" }] }),
  validateSearch: (s: Record<string, unknown>) => ({
    role: (typeof s.role === "string" && ["donor", "ngo", "volunteer"].includes(s.role) ? s.role : "donor") as Role,
  }),
  component: RegisterPage,
});

const roleHome: Record<string, string> = {
  donor: "/dashboard/donor", ngo: "/dashboard/ngo", volunteer: "/dashboard/volunteer", admin: "/dashboard/admin",
};

function RegisterPage() {
  const { role: initialRole } = useSearch({ from: "/register" });
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: "", email: "", phone: "", password: "", address: "", role: initialRole as Role,
  });
  const [loading, setLoading] = useState(false);

  return (
    <div className="grid min-h-screen place-items-center px-4 py-10" style={{ background: "var(--gradient-soft)" }}>
      <Card className="w-full max-w-lg p-8">
        <Link to="/" className="mb-6 flex items-center gap-2 font-semibold">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground"><Leaf className="h-5 w-5" /></span>
          Zero Waste Connect
        </Link>
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="mt-1 text-sm text-muted-foreground">Join the network and start making impact.</p>
        <form
          className="mt-6 grid gap-4"
          onSubmit={async (e) => {
            e.preventDefault();
            if (form.password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
            setLoading(true);
            try {
              const u = await register(form);
              toast.success("Welcome aboard!");
              navigate({ to: roleHome[u.role] as any });
            } catch (err: any) {
              toast.error(err.message || "Sign up failed");
            } finally { setLoading(false); }
          }}
        >
          <div className="grid gap-2"><Label>Full name</Label><Input required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2"><Label>Email</Label><Input type="email" required maxLength={255} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="grid gap-2"><Label>Phone</Label><Input maxLength={20} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          </div>
          <div className="grid gap-2"><Label>Password</Label><Input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          <div className="grid gap-2"><Label>Address</Label><Textarea rows={2} maxLength={300} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div className="grid gap-2">
            <Label>Role</Label>
            <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v as Role })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="donor">Donor</SelectItem>
                <SelectItem value="ngo">NGO</SelectItem>
                <SelectItem value="volunteer">Volunteer</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" disabled={loading}>{loading ? "Creating..." : "Create account"}</Button>
        </form>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Already have an account? <Link to="/login" className="text-primary hover:underline">Log in</Link>
        </p>
      </Card>
    </div>
  );
}