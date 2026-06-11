import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LayoutDashboard, MapPin, Phone, Truck, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/lib/auth-context";
import { acceptPickup, isDonationExpired, listDonations, listPickups, updatePickup, type Donation, type Pickup } from "@/lib/api";

export const Route = createFileRoute("/dashboard/volunteer")({
  head: () => ({ meta: [{ title: "Volunteer — Zero Waste Connect" }] }),
  component: VolunteerDashboard,
});

function VolunteerDashboard() {
  const { user } = useAuth();
  const [available, setAvailable] = useState<Donation[]>([]);
  const [mine, setMine] = useState<Pickup[]>([]);
  const [allDonations, setAllDonations] = useState<Donation[]>([]);

  const refresh = async () => {
    const accepted = await listDonations({ status: "accepted" });
    setAvailable(accepted.filter(d => !isDonationExpired(d)));
    setAllDonations(await listDonations());
    if (user) setMine(await listPickups({ volunteerId: user._id }));
  };
  useEffect(() => { refresh(); }, [user?._id]);

  const donationFor = (id: string) => allDonations.find(d => d._id === id);

  return (
    <DashboardShell title="Volunteer" nav={[{ to: "/dashboard/volunteer", label: "Pickup tasks", icon: LayoutDashboard }]}>
      <h1 className="text-2xl font-bold">Pickup tasks</h1>
      <p className="text-muted-foreground">Accept tasks and deliver food to people in need.</p>

      <h2 className="mt-6 text-lg font-semibold">Available tasks</h2>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {available.length === 0 && <p className="text-sm text-muted-foreground">No tasks waiting right now — check back soon.</p>}
        {available.map(d => (
          <Card key={d._id} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold">{d.foodTitle}</div>
                <div className="text-xs text-muted-foreground">{d.donorName} • {d.meals || "—"} meals</div>
              </div>
              <Badge variant="secondary">{d.category}</Badge>
            </div>
            <div className="mt-3 space-y-1 text-xs text-muted-foreground">
              <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> Pickup: {d.pickupAddress}</div>
              {d.contact && <div className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /> {d.contact}</div>}
            </div>
            <Button className="mt-3 w-full" onClick={async () => { if (!user) return; await acceptPickup(user._id, d._id); toast.success("Task accepted"); refresh(); }}>
              Accept task
            </Button>
          </Card>
        ))}
      </div>

      <h2 className="mt-10 text-lg font-semibold">My pickups</h2>
      <div className="mt-3 space-y-3">
        {mine.length === 0 && <p className="text-sm text-muted-foreground">You haven't accepted any tasks yet.</p>}
        {mine.map(p => {
          const d = donationFor(p.donationId);
          return (
            <Card key={p._id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">{d?.foodTitle ?? "Donation"}</div>
                  <div className="text-xs text-muted-foreground">{d?.pickupAddress}</div>
                </div>
                <div className="flex gap-2">
                  <Badge variant={p.pickupStatus === "picked" ? "default" : "secondary"} className="capitalize">
                    <Truck className="mr-1 h-3 w-3" />{p.pickupStatus}
                  </Badge>
                  <Badge variant={p.deliveryStatus === "delivered" ? "default" : "secondary"} className="capitalize">
                    <CheckCircle2 className="mr-1 h-3 w-3" />{p.deliveryStatus}
                  </Badge>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline" disabled={p.pickupStatus === "picked"} onClick={async () => { await updatePickup(p._id, { pickupStatus: "picked" }); toast.success("Marked as picked up"); refresh(); }}>
                  Mark picked up
                </Button>
                <Button size="sm" disabled={p.deliveryStatus === "delivered" || p.pickupStatus !== "picked"} onClick={async () => { await updatePickup(p._id, { deliveryStatus: "delivered" }); toast.success("Delivered! Thank you 🌱"); refresh(); }}>
                  Mark delivered
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </DashboardShell>
  );
}