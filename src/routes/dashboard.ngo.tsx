import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { LayoutDashboard, Search, MapPin, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/lib/auth-context";
import { createRequest, isDonationExpired, listDonations, listRequests, type Donation, type FoodRequest } from "@/lib/api";

export const Route = createFileRoute("/dashboard/ngo")({
  head: () => ({ meta: [{ title: "NGO — Zero Waste Connect" }] }),
  component: NGODashboard,
});

function NGODashboard() {
  const { user } = useAuth();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [requests, setRequests] = useState<FoodRequest[]>([]);
  const [q, setQ] = useState(""); const [cat, setCat] = useState("All");

  const refresh = async () => {
    setDonations(await listDonations({ status: "active" }));
    if (user) setRequests(await listRequests({ ngoId: user._id }));
  };
  useEffect(() => { refresh(); }, [user?._id]);

  const filtered = useMemo(() => donations.filter(d =>
    !isDonationExpired(d) &&
    (cat === "All" || d.category === cat) &&
    (q === "" || d.foodTitle.toLowerCase().includes(q.toLowerCase()) || d.pickupAddress.toLowerCase().includes(q.toLowerCase()))
  ), [donations, q, cat]);

  const requestNow = async (d: Donation) => {
    if (!user) return;
    await createRequest({ ngoId: user._id, ngoName: user.name, donationId: d._id });
    toast.success(`Requested "${d.foodTitle}"`);
    refresh();
  };

  const byStatus = {
    pending: requests.filter(r => r.status === "pending"),
    approved: requests.filter(r => r.status === "approved"),
    delivered: requests.filter(r => r.status === "delivered"),
  };

  return (
    <DashboardShell title="NGO" nav={[{ to: "/dashboard/ngo", label: "Available food", icon: LayoutDashboard }]}>
      <h1 className="text-2xl font-bold">Available donations</h1>
      <p className="text-muted-foreground">Browse surplus food near you and request what you need.</p>

      <Card className="mt-6 p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search by food or location" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={cat} onChange={(e) => setCat(e.target.value)}>
            {["All", "Cooked Meal", "Bakery", "Produce", "Packaged", "Dairy", "Other"].map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
      </Card>

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.length === 0 && <p className="col-span-full py-10 text-center text-sm text-muted-foreground">No donations match your filters.</p>}
        {filtered.map(d => (
          <Card key={d._id} className="overflow-hidden">
            {d.image ? <img src={d.image} alt="" className="h-36 w-full object-cover" /> : <div className="h-36 w-full bg-gradient-to-br from-primary/20 to-accent/30" />}
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold">{d.foodTitle}</div>
                  <div className="text-xs text-muted-foreground">{d.donorName ?? "Donor"}</div>
                </div>
                <Badge variant={isDonationExpired(d) ? "destructive" : "secondary"}>{isDonationExpired(d) ? "Expired" : d.category}</Badge>
              </div>
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> {d.pickupAddress}</div>
                {d.expiryTime && (
                  <div className={`flex items-center gap-2 ${isDonationExpired(d) ? "text-destructive font-medium" : ""}`}>
                    <Clock className="h-3.5 w-3.5" />
                    {isDonationExpired(d) ? "Expired" : `Expires ${new Date(d.expiryTime).toLocaleString()}`}
                  </div>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm font-medium">{d.meals || "—"} meals • {d.quantity}</span>
                <Button size="sm" onClick={() => requestNow(d)}>Request</Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <h2 className="mt-10 text-xl font-bold">My requests</h2>
      <Card className="mt-3 p-4">
        <Tabs defaultValue="pending">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pending">Pending ({byStatus.pending.length})</TabsTrigger>
            <TabsTrigger value="approved">Approved ({byStatus.approved.length})</TabsTrigger>
            <TabsTrigger value="delivered">Delivered ({byStatus.delivered.length})</TabsTrigger>
          </TabsList>
          {(["pending", "approved", "delivered"] as const).map(k => (
            <TabsContent key={k} value={k}>
              {byStatus[k].length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">Nothing here yet.</p> : (
                <ul className="space-y-2">
                  {byStatus[k].map(r => (
                    <li key={r._id} className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
                      <span>Donation #{r.donationId.slice(0, 6)}</span>
                      <Badge variant="secondary" className="capitalize">{r.status}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </Card>
    </DashboardShell>
  );
}