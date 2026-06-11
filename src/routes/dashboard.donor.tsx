import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LayoutDashboard, PlusCircle, Package, CheckCircle2, Clock, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/lib/auth-context";
import { createDonation, deleteDonation, isDonationExpired, listDonations, type Donation } from "@/lib/api";

export const Route = createFileRoute("/dashboard/donor")({
  head: () => ({ meta: [{ title: "Donor — Zero Waste Connect" }] }),
  component: DonorDashboard,
});

const empty = {
  foodTitle: "", category: "Cooked Meal", quantity: "", meals: 0,
  preparationTime: "", expiryTime: "", pickupAddress: "", contact: "", image: "",
};

function DonorDashboard() {
  const { user } = useAuth();
  const [form, setForm] = useState({ ...empty });
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    if (!user) return;
    setLoading(true);
    setDonations(await listDonations({ donorId: user._id }));
    setLoading(false);
  };
  useEffect(() => { refresh(); }, [user?._id]);

  const submit = async (status: "active" | "draft") => {
    if (!user) return;
    if (!form.foodTitle || !form.pickupAddress) { toast.error("Title and pickup address are required"); return; }
    await createDonation({
      donorId: user._id, donorName: user.name, ...form, meals: Number(form.meals) || 0, status,
    });
    toast.success(status === "draft" ? "Saved as draft" : "Donation listed!");
    setForm({ ...empty });
    refresh();
  };

  const groups = {
    active: donations.filter(d => d.status === "active" && !isDonationExpired(d)),
    accepted: donations.filter(d => d.status === "accepted" && !isDonationExpired(d)),
    completed: donations.filter(d => d.status === "completed"),
    expired: donations.filter(d => isDonationExpired(d) && d.status !== "completed"),
  };

  return (
    <DashboardShell title="Donor" nav={[{ to: "/dashboard/donor", label: "Overview", icon: LayoutDashboard }]}>
      <h1 className="text-2xl font-bold">Hi {user?.name?.split(" ")[0]} 👋</h1>
      <p className="text-muted-foreground">List surplus food and track its journey.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Card className="p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><PlusCircle className="h-5 w-5 text-primary" /> New donation</h2>
          <div className="mt-4 grid gap-3">
            <div className="grid gap-1.5"><Label>Food title</Label><Input value={form.foodTitle} onChange={(e) => setForm({ ...form, foodTitle: e.target.value })} maxLength={120} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5"><Label>Category</Label>
                <select className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {["Cooked Meal", "Bakery", "Produce", "Packaged", "Dairy", "Other"].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="grid gap-1.5"><Label>Quantity</Label><Input placeholder="e.g. 10 kg" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="grid gap-1.5"><Label>Meals</Label><Input type="number" min={0} value={form.meals} onChange={(e) => setForm({ ...form, meals: Number(e.target.value) })} /></div>
              <div className="grid gap-1.5"><Label>Prepared at</Label><Input type="datetime-local" value={form.preparationTime} onChange={(e) => setForm({ ...form, preparationTime: e.target.value })} /></div>
              <div className="grid gap-1.5"><Label>Expires at</Label><Input type="datetime-local" value={form.expiryTime} onChange={(e) => setForm({ ...form, expiryTime: e.target.value })} /></div>
            </div>
            <div className="grid gap-1.5"><Label>Pickup address</Label><Textarea rows={2} value={form.pickupAddress} onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })} maxLength={300} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5"><Label>Contact number</Label><Input value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} maxLength={20} /></div>
              <div className="grid gap-1.5"><Label>Image URL</Label><Input placeholder="https://..." value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} /></div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={() => submit("active")}>Submit donation</Button>
              <Button variant="outline" onClick={() => submit("draft")}>Save draft</Button>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Active" value={groups.active.length} icon={Clock} />
            <Stat label="Accepted" value={groups.accepted.length} icon={Package} />
            <Stat label="Completed" value={groups.completed.length} icon={CheckCircle2} />
            <Stat label="Expired" value={groups.expired.length} icon={Trash2} />
          </div>
          <Tabs defaultValue="active">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="accepted">Accepted</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
              <TabsTrigger value="expired">Expired</TabsTrigger>
            </TabsList>
            {(["active", "accepted", "completed", "expired"] as const).map(k => (
              <TabsContent key={k} value={k}>
                {loading ? <Skeleton /> : groups[k].length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">No {k} donations</p>
                ) : (
                  <ul className="space-y-2">
                    {groups[k].map(d => (
                      <li key={d._id} className="flex items-start justify-between gap-3 rounded-lg border border-border p-3">
                        <div>
                          <div className="font-medium">{d.foodTitle}</div>
                          <div className="text-xs text-muted-foreground">{d.category} • {d.quantity} • {d.meals} meals</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="capitalize">{d.status}</Badge>
                          <Button size="icon" variant="ghost" onClick={async () => { await deleteDonation(d._id); refresh(); toast.success("Removed"); }}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </Card>
      </div>
    </DashboardShell>
  );
}

function Stat({ label, value, icon: Icon }: any) {
  return (
    <div className="rounded-lg border border-border bg-secondary/30 p-3">
      <Icon className="h-4 w-4 text-primary" />
      <div className="mt-1 text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function Skeleton() {
  return <div className="space-y-2 py-2">{[1,2,3].map(i => <div key={i} className="h-14 animate-pulse rounded-lg bg-muted" />)}</div>;
}