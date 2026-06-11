// Configurable API client. Set VITE_API_BASE_URL to point at your MongoDB/Express backend.
// If unset, we fall back to a localStorage-backed mock so the UI works end-to-end immediately.

const BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL as string | undefined;
const TOKEN_KEY = "zwc_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function http<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string> | undefined),
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE_URL}${path}`, { ...init, headers });
  if (!res.ok) {
    let msg = res.statusText;
    try { msg = (await res.json()).message ?? msg; } catch {}
    throw new Error(msg);
  }
  return res.json();
}

// -------- Mock backend (localStorage) --------
type Dict<T> = Record<string, T>;
const MOCK_KEYS = {
  users: "zwc_users",
  donations: "zwc_donations",
  requests: "zwc_requests",
  pickups: "zwc_pickups",
  feedback: "zwc_feedback",
  currentUser: "zwc_current_user",
};
function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback; } catch { return fallback; }
}
function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}
function uid() { return Math.random().toString(36).slice(2, 10); }

export type Role = "donor" | "ngo" | "volunteer" | "admin";
export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  address?: string;
  createdAt: string;
}
export interface Donation {
  _id: string;
  donorId: string;
  donorName?: string;
  foodTitle: string;
  category: string;
  quantity: string;
  meals: number;
  preparationTime: string;
  expiryTime: string;
  image?: string;
  pickupAddress: string;
  contact?: string;
  status: "active" | "accepted" | "completed" | "expired" | "draft";
  createdAt: string;
}
export interface FoodRequest {
  _id: string;
  ngoId: string;
  ngoName?: string;
  donationId: string;
  status: "pending" | "approved" | "delivered";
  requestDate: string;
}
export interface Pickup {
  _id: string;
  volunteerId: string;
  donationId: string;
  pickupStatus: "pending" | "picked";
  deliveryStatus: "pending" | "delivered";
  assignedDate: string;
}

// ---- mock helpers ----
const isMock = () => !BASE_URL;

function seedIfEmpty() {
  if (!isMock()) return;
  const users = read<User[]>(MOCK_KEYS.users, []);
  if (users.length === 0) {
    const seed: User[] = [
      { _id: "u_admin", name: "Admin", email: "admin@zwc.org", role: "admin", createdAt: new Date().toISOString() },
    ];
    write(MOCK_KEYS.users, seed);
    // passwords
    write("zwc_pw", { "admin@zwc.org": "admin123" });
  }
}
seedIfEmpty();

// ---- Auth ----
export function isDonationExpired(donation: Pick<Donation, "expiryTime">): boolean {
  if (!donation.expiryTime) return false;
  return new Date(donation.expiryTime).getTime() < Date.now();
}

export async function register(input: {
  name: string; email: string; phone?: string; password: string; address?: string; role: Role;
}): Promise<{ user: User; token: string }> {
  if (!isMock()) {
    const data = await http<{ user: User; token: string }>("/auth/register", { method: "POST", body: JSON.stringify(input) });
    setToken(data.token);
    return data;
  }
  const users = read<User[]>(MOCK_KEYS.users, []);
  if (users.some(u => u.email === input.email)) throw new Error("Email already registered");
  const user: User = {
    _id: uid(), name: input.name, email: input.email, phone: input.phone,
    role: input.role, address: input.address, createdAt: new Date().toISOString(),
  };
  users.push(user);
  write(MOCK_KEYS.users, users);
  const pw = read<Dict<string>>("zwc_pw", {});
  pw[input.email] = input.password;
  write("zwc_pw", pw);
  const token = `mock.${user._id}`;
  setToken(token);
  write(MOCK_KEYS.currentUser, user);
  return { user, token };
}

export async function login(email: string, password: string): Promise<{ user: User; token: string }> {
  if (!isMock()) {
    const data = await http<{ user: User; token: string }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    setToken(data.token);
    return data;
  }
  const users = read<User[]>(MOCK_KEYS.users, []);
  const pw = read<Dict<string>>("zwc_pw", {});
  const user = users.find(u => u.email === email);
  if (!user || pw[email] !== password) throw new Error("Invalid email or password");
  const token = `mock.${user._id}`;
  setToken(token);
  write(MOCK_KEYS.currentUser, user);
  return { user, token };
}

export async function me(): Promise<User | null> {
  if (!getToken()) return null;
  if (!isMock()) {
    try { return await http<User>("/auth/me"); } catch { setToken(null); return null; }
  }
  return read<User | null>(MOCK_KEYS.currentUser, null);
}

export function logout() {
  setToken(null);
  if (typeof window !== "undefined") localStorage.removeItem(MOCK_KEYS.currentUser);
}

// ---- Donations ----
export async function listDonations(filter?: { status?: Donation["status"]; donorId?: string }): Promise<Donation[]> {
  if (!isMock()) {
    const q = new URLSearchParams(filter as any).toString();
    return http<Donation[]>(`/donations${q ? `?${q}` : ""}`);
  }
  let all = read<Donation[]>(MOCK_KEYS.donations, []);
  if (filter?.status) all = all.filter(d => d.status === filter.status);
  if (filter?.donorId) all = all.filter(d => d.donorId === filter.donorId);
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createDonation(input: Omit<Donation, "_id" | "createdAt" | "status"> & { status?: Donation["status"] }): Promise<Donation> {
  if (!isMock()) return http<Donation>("/donations", { method: "POST", body: JSON.stringify(input) });
  const all = read<Donation[]>(MOCK_KEYS.donations, []);
  const d: Donation = { ...input, _id: uid(), createdAt: new Date().toISOString(), status: input.status ?? "active" };
  all.unshift(d);
  write(MOCK_KEYS.donations, all);
  return d;
}

export async function updateDonation(id: string, patch: Partial<Donation>): Promise<Donation> {
  if (!isMock()) return http<Donation>(`/donations/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
  const all = read<Donation[]>(MOCK_KEYS.donations, []);
  const idx = all.findIndex(d => d._id === id);
  if (idx === -1) throw new Error("Not found");
  all[idx] = { ...all[idx], ...patch };
  write(MOCK_KEYS.donations, all);
  return all[idx];
}

export async function deleteDonation(id: string): Promise<void> {
  if (!isMock()) { await http(`/donations/${id}`, { method: "DELETE" }); return; }
  const all = read<Donation[]>(MOCK_KEYS.donations, []).filter(d => d._id !== id);
  write(MOCK_KEYS.donations, all);
}

// ---- Requests ----
export async function listRequests(filter?: { ngoId?: string }): Promise<FoodRequest[]> {
  if (!isMock()) {
    const q = new URLSearchParams(filter as any).toString();
    return http<FoodRequest[]>(`/requests${q ? `?${q}` : ""}`);
  }
  let all = read<FoodRequest[]>(MOCK_KEYS.requests, []);
  if (filter?.ngoId) all = all.filter(r => r.ngoId === filter.ngoId);
  return all;
}

export async function createRequest(input: { ngoId: string; ngoName?: string; donationId: string }): Promise<FoodRequest> {
  if (!isMock()) return http<FoodRequest>("/requests", { method: "POST", body: JSON.stringify(input) });
  const all = read<FoodRequest[]>(MOCK_KEYS.requests, []);
  const r: FoodRequest = { ...input, _id: uid(), status: "pending", requestDate: new Date().toISOString() };
  all.unshift(r);
  write(MOCK_KEYS.requests, all);
  await updateDonation(input.donationId, { status: "accepted" });
  return r;
}

// ---- Pickups ----
export async function listPickups(filter?: { volunteerId?: string }): Promise<Pickup[]> {
  if (!isMock()) {
    const q = new URLSearchParams(filter as any).toString();
    return http<Pickup[]>(`/pickups${q ? `?${q}` : ""}`);
  }
  let all = read<Pickup[]>(MOCK_KEYS.pickups, []);
  if (filter?.volunteerId) all = all.filter(p => p.volunteerId === filter.volunteerId);
  return all;
}

export async function acceptPickup(volunteerId: string, donationId: string): Promise<Pickup> {
  if (!isMock()) return http<Pickup>("/pickups", { method: "POST", body: JSON.stringify({ volunteerId, donationId }) });
  const all = read<Pickup[]>(MOCK_KEYS.pickups, []);
  const p: Pickup = { _id: uid(), volunteerId, donationId, pickupStatus: "pending", deliveryStatus: "pending", assignedDate: new Date().toISOString() };
  all.unshift(p);
  write(MOCK_KEYS.pickups, all);
  return p;
}

export async function updatePickup(id: string, patch: Partial<Pickup>): Promise<Pickup> {
  if (!isMock()) return http<Pickup>(`/pickups/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
  const all = read<Pickup[]>(MOCK_KEYS.pickups, []);
  const idx = all.findIndex(p => p._id === id);
  if (idx === -1) throw new Error("Not found");
  all[idx] = { ...all[idx], ...patch };
  if (patch.deliveryStatus === "delivered") {
    await updateDonation(all[idx].donationId, { status: "completed" });
  }
  write(MOCK_KEYS.pickups, all);
  return all[idx];
}

// ---- Users (admin) ----
export async function listUsers(): Promise<User[]> {
  if (!isMock()) return http<User[]>("/users");
  return read<User[]>(MOCK_KEYS.users, []);
}

export async function deleteUser(id: string): Promise<void> {
  if (!isMock()) { await http(`/users/${id}`, { method: "DELETE" }); return; }
  const all = read<User[]>(MOCK_KEYS.users, []).filter(u => u._id !== id);
  write(MOCK_KEYS.users, all);
}

// ---- Feedback / Contact ----
export async function submitFeedback(input: { userId?: string; rating: number; comments: string }) {
  if (!isMock()) return http("/feedback", { method: "POST", body: JSON.stringify(input) });
  const all = read<any[]>(MOCK_KEYS.feedback, []);
  all.unshift({ ...input, _id: uid(), createdAt: new Date().toISOString() });
  write(MOCK_KEYS.feedback, all);
}

export async function submitContact(input: { name: string; email: string; message: string }) {
  if (!isMock()) return http("/contact", { method: "POST", body: JSON.stringify(input) });
  // mock: just store
  const all = read<any[]>("zwc_contact", []);
  all.unshift({ ...input, _id: uid(), createdAt: new Date().toISOString() });
  write("zwc_contact", all);
}

export function isUsingMock() { return isMock(); }