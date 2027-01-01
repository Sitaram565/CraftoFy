export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "customer" | "admin";
  isActive: boolean;
  dob: string | null;
  gender: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Address {
  id: string;
  label: string;
  name: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  currentStep: string;
  totalPaise: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string | null;
  timeline: string | null;
  createdAt: string;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      credentials: "include",
      headers: {
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError("The account service is unavailable. Please try again.", 0);
  }

  if (!response.ok) {
    let message = "The request could not be completed.";
    try {
      const body = await response.json() as { error?: unknown };
      if (typeof body.error === "string") message = body.error;
    } catch {
      // Keep a generic message when the server has no JSON error body.
    }
    throw new ApiError(message, response.status);
  }
  if (response.status === 204) return undefined as T;
  return await response.json() as T;
}

export const authApi = {
  me: () => request<{ user: AuthUser }>("/api/auth/me"),
  login: (input: { email: string; password: string }) =>
    request<{ user: AuthUser }>("/api/auth/login", { method: "POST", body: JSON.stringify(input) }),
  signup: (input: { name: string; email: string; phone: string; password: string }) =>
    request<{ user: AuthUser }>("/api/auth/signup", { method: "POST", body: JSON.stringify(input) }),
  logout: () => request<void>("/api/auth/logout", { method: "POST" }),
  updateProfile: (input: Partial<Pick<AuthUser, "name" | "email" | "phone" | "dob" | "gender">>) =>
    request<{ user: AuthUser }>("/api/auth/me", { method: "PATCH", body: JSON.stringify(input) }),
  changePassword: (input: { currentPassword: string; newPassword: string }) =>
    request<void>("/api/auth/change-password", { method: "POST", body: JSON.stringify(input) }),
  myOrders: () => request<{ orders: OrderRecord[] }>("/api/orders/mine"),
  adminOverview: () => request<{
    totalOrders: number; pendingOrders: number; deliveredOrders: number;
    totalRevenuePaise: number; customerCount: number; recentOrders: OrderRecord[];
  }>("/api/admin/overview"),
  adminOrders: () => request<{ orders: OrderRecord[] }>("/api/admin/orders"),
  adminUsers: () => request<{ users: AuthUser[] }>("/api/admin/users"),
  updateOrderStatus: (id: string, status: string) =>
    request<{ order: OrderRecord }>(`/api/admin/orders/${encodeURIComponent(id)}/status`, {
      method: "PATCH", body: JSON.stringify({ status }),
    }),
  addresses: () => request<{ addresses: Address[] }>("/api/auth/me/addresses"),
  createAddress: (input: Omit<Address, "id">) =>
    request<{ address: Address }>("/api/auth/me/addresses", { method: "POST", body: JSON.stringify(input) }),
  updateAddress: (id: string, input: Partial<Omit<Address, "id">>) =>
    request<{ address: Address }>(`/api/auth/me/addresses/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(input) }),
  deleteAddress: (id: string) =>
    request<void>(`/api/auth/me/addresses/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
