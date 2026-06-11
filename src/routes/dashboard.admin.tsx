import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LayoutDashboard, Users as UsersIcon, Package, CheckCircle2, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { deleteDonation, deleteUser, isDonationExpired, listDonations, listPickups, listRequests, listUsers, type Donation, type FoodRequest, type Pickup, type User } from "@/lib/api";

export const Route = createFileRoute("/dashboard/admin")({
  head: () => ({ meta: [{ title: "Admin — Zero Waste Connect" }] }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [requests, setRequests] = useState<FoodRequest[]>([]);
  const [pickups, setPickups] = useState<Pickup[]>([]);

  const refresh = async () => {
    setUsers(await listUsers());
    setDonations(await listDonations());
    setRequests(await listRequests());
    setPickups(await listPickups());
  };
  useEffect(() => { refresh(); }, []);

  const delivered = pickups.filter(p => p.deliveryStatus === "delivered").length;

  return (
    <DashboardShell title="Admin" nav={[{ to: "/dashboard/admin", label: "Overview", icon: LayoutDashboard }]}>
      <h1 className="text-2xl font-bold">Network overview</h1>
      <p className="text-muted-foreground">Manage the platform and track community impact.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPI label="Total users" value={users.length} icon={UsersIcon} />
        <KPI label="Total donations" value={donations.length} icon={Package} />
        <KPI label="Total requests" value={requests.length} icon={Package} />
        <KPI label="Completed deliveries" value={delivered} icon={CheckCircle2} />
      </div>

      <Tabs defaultValue="users" className="mt-8">
        <TabsList>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="donations">Donations</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card className="p-4">
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr><th className="py-2">Name</th><th>Email</th><th>Role</th><th></th></tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} className="border-t border-border">
                    <td className="py-2">{u.name}</td>
                    <td>{u.email}</td>
                    <td><Badge variant="secondary" className="capitalize">{u.role}</Badge></td>
                    <td className="text-right">
                      <Button size="icon" variant="ghost" onClick={async () => { await deleteUser(u._id); toast.success("User removed"); refresh(); }}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </TabsContent>

        <TabsContent value="donations">
          <Card className="p-4">
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr><th className="py-2">Title</th><th>Donor</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {donations.map(d => (
                  <tr key={d._id} className="border-t border-border">
                    <td className="py-2">{d.foodTitle}</td>
                    <td>{d.donorName ?? "—"}</td>
                    <td><Badge variant={isDonationExpired(d) ? "destructive" : "secondary"} className="capitalize">{isDonationExpired(d) ? "expired" : d.status}</Badge></td>
                    <td className="text-right">
                      <Button size="icon" variant="ghost" onClick={async () => { await deleteDonation(d._id); toast.success("Donation removed"); refresh(); }}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid gap-4 md:grid-cols-3">
            <KPI label="Meals rescued" value={donations.reduce((s, d) => s + (d.meals || 0), 0)} icon={CheckCircle2} />
            <KPI label="Food waste prevented (kg)" value={donations.length * 5} icon={Package} />
            <KPI label="CO₂ saved (kg)" value={Math.round(donations.length * 12.5)} icon={Package} />
          </div>
          <Card className="mt-4 p-6">
            <div className="text-sm font-medium">Top donors</div>
            <ul className="mt-3 space-y-2 text-sm">
              {topDonors(donations).map(([name, count]) => (
                <li key={name} className="flex items-center justify-between"><span>{name}</span><Badge variant="secondary">{count}</Badge></li>
              ))}
              {donations.length === 0 && <li className="text-muted-foreground">No donations yet.</li>}
            </ul>
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardShell>
  );
}

function KPI({ label, value, icon: Icon }: any) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="h-5 w-5" /></span>
        <div>
          <div className="text-2xl font-bold">{value}</div>
          <div className="text-xs text-muted-foreground">{label}</div>
        </div>
      </div>
    </Card>
  );
}

function topDonors(donations: Donation[]) {
  const counts: Record<string, number> = {};
  for (const d of donations) counts[d.donorName ?? "Anonymous"] = (counts[d.donorName ?? "Anonymous"] ?? 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
}