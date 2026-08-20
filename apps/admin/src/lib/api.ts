const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  error?: { message: string; statusCode?: number };
  timestamp: string;
};

export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  _count?: { orders: number; organizedEvents: number };
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  isActive: boolean;
  _count?: { events: number };
};

export type Venue = {
  id: string;
  name: string;
  address?: string;
  city?: string;
  country?: string;
  capacity?: number;
};

export type TicketType = {
  id: string;
  name: string;
  description?: string;
  price: number;
  quantity: number;
  sold: number;
  minPerOrder: number;
  maxPerOrder: number;
  isActive: boolean;
};

export type Event = {
  id: string;
  title: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  date: string;
  dateEnd?: string;
  doorsOpen?: string;
  status: string;
  isFeatured: boolean;
  maxPerOrder: number;
  categoryId: string;
  venueId?: string;
  organizerId: string;
  category?: Category;
  venue?: Venue;
  organizer?: { id: string; firstName?: string; lastName?: string; email: string };
  ticketTypes?: TicketType[];
  _count?: { orders: number };
};

export type EventListResponse = {
  events: Event[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type Plugin = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  version: string;
  type: string;
  isActive: boolean;
  settings?: { id: string; key: string; value: string; isSecret: boolean }[];
};

export type OrderItem = {
  id: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  ticketType: { id: string; name: string };
};

export type Order = {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  currency: string;
  paymentMethod?: string;
  notes?: string;
  event: { id: string; title: string; date?: string; imageUrl?: string };
  user?: { id: string; firstName?: string; lastName?: string; email: string };
  items: OrderItem[];
  coupon?: { code: string; type: string; value: number };
  paidAt?: string;
  createdAt: string;
};

export type AdminDashboard = {
  stats: {
    totalUsers: number;
    totalOrganizers: number;
    totalEvents: number;
    publishedEvents: number;
    totalOrders: number;
    totalRevenue: number;
    activePlugins: number;
  };
  recentOrders: Order[];
};

export type AdminReports = {
  totalOrders: number;
  totalRevenue: number;
  totalPlatformFee?: number;
  totalSubtotal?: number;
  newUsers: number;
  byEvent: { event: Event; orders: number; revenue: number; platformFee?: number }[];
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  const body = (await response.json()) as ApiResponse<T>;
  if (!response.ok || !body.success) {
    throw new Error(body.error?.message ?? "Bir hata olustu.");
  }
  return body.data;
}

async function authenticatedRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const accessToken = sessionStorage.getItem("accessToken");
  if (!accessToken) throw new Error("Oturum bulunamadi.");
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      ...options.headers,
    },
  });
  const body = (await response.json()) as ApiResponse<T>;
  if (response.status === 401) {
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("user");
    window.location.href = "/login";
    throw new Error("Oturum sureci doldu.");
  }
  if (!response.ok || !body.success) {
    throw new Error(body.error?.message ?? "Bir hata olustu.");
  }
  return body.data;
}

export const adminApi = {
  getDashboard() {
    return authenticatedRequest<AdminDashboard>("/admin/dashboard");
  },
  getUsers(page?: number, limit?: number, role?: string, search?: string) {
    const params = new URLSearchParams();
    if (page) params.set("page", String(page));
    if (limit) params.set("limit", String(limit));
    if (role) params.set("role", role);
    if (search) params.set("search", search);
    const query = params.toString();
    return authenticatedRequest<{ users: User[]; total: number; page: number; limit: number; totalPages: number }>(`/admin/users${query ? `?${query}` : ""}`);
  },
  updateUser(id: string, data: { role?: string; isActive?: boolean }) {
    return authenticatedRequest<User>(`/admin/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },
  getEvents(page?: number, limit?: number, status?: string, search?: string) {
    const params = new URLSearchParams();
    if (page) params.set("page", String(page));
    if (limit) params.set("limit", String(limit));
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    const query = params.toString();
    return authenticatedRequest<EventListResponse>(`/admin/events${query ? `?${query}` : ""}`);
  },
  updateEventStatus(id: string, status: string) {
    return authenticatedRequest<Event>(`/admin/events/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
  },
  getPlugins() {
    return authenticatedRequest<Plugin[]>("/admin/plugins");
  },
  togglePlugin(id: string) {
    return authenticatedRequest<Plugin>(`/admin/plugins/${id}/toggle`, { method: "POST" });
  },
  getReports(startDate?: string, endDate?: string) {
    const params = new URLSearchParams();
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    const query = params.toString();
    return authenticatedRequest<AdminReports>(`/admin/reports${query ? `?${query}` : ""}`);
  },
  getApplications(status?: string) {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    const query = params.toString();
    return authenticatedRequest<
      {
        id: string;
        companyName: string;
        taxId?: string;
        phone?: string;
        message?: string;
        status: string;
        createdAt: string;
        user: { id: string; email: string; firstName?: string; lastName?: string };
      }[]
    >(`/admin/applications${query ? `?${query}` : ""}`);
  },
  approveApplication(id: string) {
    return authenticatedRequest(`/admin/applications/${id}/approve`, { method: "POST" });
  },
  rejectApplication(id: string) {
    return authenticatedRequest(`/admin/applications/${id}/reject`, { method: "POST" });
  },
  getOrganizations() {
    return authenticatedRequest<
      {
        id: string;
        name: string;
        slug: string;
        plan: string;
        status: string;
        balance: number;
      }[]
    >("/admin/organizations");
  },
  setOrganizationPlan(id: string, plan: string) {
    return authenticatedRequest(`/admin/organizations/${id}/plan`, {
      method: "PUT",
      body: JSON.stringify({ plan }),
    });
  },
  getPayouts(status?: string) {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    const query = params.toString();
    return authenticatedRequest<
      {
        id: string;
        amount: number;
        status: string;
        note?: string;
        createdAt: string;
        organization: { id: string; name: string; slug: string; balance: number };
      }[]
    >(`/admin/payouts${query ? `?${query}` : ""}`);
  },
  markPayoutPaid(id: string, note?: string) {
    return authenticatedRequest(`/admin/payouts/${id}/paid`, {
      method: "POST",
      body: JSON.stringify({ note }),
    });
  },
  rejectPayout(id: string, note?: string) {
    return authenticatedRequest(`/admin/payouts/${id}/reject`, {
      method: "POST",
      body: JSON.stringify({ note }),
    });
  },
};

export const categoriesApi = {
  findAll() {
    return authenticatedRequest<Category[]>("/categories");
  },
  create(input: { name: string; slug: string; icon?: string }) {
    return authenticatedRequest<Category>("/categories", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  update(id: string, input: Record<string, unknown>) {
    return authenticatedRequest<Category>(`/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },
  remove(id: string) {
    return authenticatedRequest<void>(`/categories/${id}`, { method: "DELETE" });
  },
};

export const venuesApi = {
  findAll() {
    return authenticatedRequest<Venue[]>("/venues");
  },
};
