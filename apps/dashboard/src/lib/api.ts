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
  user?: { id: string; firstName: string; lastName: string; email: string };
  event: { id: string; title: string; date?: string; imageUrl?: string };
  items: OrderItem[];
  coupon?: { code: string; type: string; value: number };
  paidAt?: string;
  createdAt: string;
};

export type OrderListResponse = {
  orders: Order[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type OrganizerDashboard = {
  stats: {
    totalEvents: number;
    publishedEvents: number;
    totalOrders: number;
    totalRevenue: number;
  };
  recentOrders: Order[];
  upcomingEvents: Event[];
};

export type OrganizerReports = {
  totalOrders: number;
  totalRevenue: number;
  byEvent: { event: Event; orders: number; revenue: number }[];
  byDate: { date: string; orders: number; revenue: number }[];
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  const body = (await response.json()) as ApiResponse<T>;
  if (!response.ok || !body.success) {
    throw new Error(body.error?.message ?? "Bir hata olustu.");
  }
  return body.data;
}

let refreshPromise: Promise<{ accessToken: string; user: User }> | null = null;

async function refreshSession(): Promise<{ accessToken: string; user: User }> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const data = await request<{ accessToken: string; user: User }>("/auth/refresh", {
        method: "POST",
      });
      sessionStorage.setItem("accessToken", data.accessToken);
      sessionStorage.setItem("user", JSON.stringify(data.user));
      return data;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

async function authenticatedRequest<T>(
  path: string,
  options: RequestInit = {},
  retried = false,
): Promise<T> {
  const accessToken = sessionStorage.getItem("accessToken");
  if (!accessToken) throw new Error("Oturum bulunamadi.");
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      ...options.headers,
    },
  });

  if (response.status === 401 && !retried) {
    try {
      await refreshSession();
      return authenticatedRequest<T>(path, options, true);
    } catch {
      sessionStorage.removeItem("accessToken");
      sessionStorage.removeItem("user");
      window.location.href = "/login";
      throw new Error("Oturum sureci doldu.");
    }
  }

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

export async function downloadOrderTicket(
  orderId: string,
  orderNumber: string,
  format: "pdf" | "html" = "pdf",
) {
  const accessToken = sessionStorage.getItem("accessToken");
  if (!accessToken) throw new Error("Oturum bulunamadi.");

  let token = accessToken;
  let response = await fetch(`${API_URL}/orders/${orderId}/ticket?format=${format}`, {
    credentials: "include",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (response.status === 401) {
    const refreshed = await refreshSession();
    token = refreshed.accessToken;
    response = await fetch(`${API_URL}/orders/${orderId}/ticket?format=${format}`, {
      credentials: "include",
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  if (!response.ok) {
    throw new Error("Bilet indirilemedi");
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `bilet-${orderNumber}.${format}`;
  a.click();
  window.URL.revokeObjectURL(url);
}

export const organizerApi = {
  getDashboard() {
    return authenticatedRequest<OrganizerDashboard>("/organizer/dashboard");
  },
  getEvents(page?: number, limit?: number, status?: string) {
    const params = new URLSearchParams();
    if (page) params.set("page", String(page));
    if (limit) params.set("limit", String(limit));
    if (status) params.set("status", status);
    const query = params.toString();
    return authenticatedRequest<EventListResponse>(`/organizer/events${query ? `?${query}` : ""}`);
  },
  getEventDetail(eventId: string) {
    return authenticatedRequest<Event>(`/organizer/events/${eventId}`);
  },
  getEventOrders(eventId: string, page?: number, limit?: number, status?: string) {
    const params = new URLSearchParams();
    if (page) params.set("page", String(page));
    if (limit) params.set("limit", String(limit));
    if (status) params.set("status", status);
    const query = params.toString();
    return authenticatedRequest<OrderListResponse>(
      `/organizer/events/${eventId}/orders${query ? `?${query}` : ""}`,
    );
  },
  getAllOrders(page?: number, limit?: number, status?: string, search?: string) {
    const params = new URLSearchParams();
    if (page) params.set("page", String(page));
    if (limit) params.set("limit", String(limit));
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    const query = params.toString();
    return authenticatedRequest<OrderListResponse>(`/organizer/orders${query ? `?${query}` : ""}`);
  },
  getOrder(orderId: string) {
    return authenticatedRequest<Order>(`/organizer/orders/${orderId}`);
  },
  getReports(startDate?: string, endDate?: string) {
    const params = new URLSearchParams();
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    const query = params.toString();
    return authenticatedRequest<OrganizerReports>(`/organizer/reports${query ? `?${query}` : ""}`);
  },
};

export const eventsApi = {
  create(input: {
    title: string;
    slug: string;
    description?: string;
    date: string;
    categoryId: string;
    venueId?: string;
  }) {
    return authenticatedRequest<Event>("/events", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  update(id: string, input: Record<string, unknown>) {
    return authenticatedRequest<Event>(`/events/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },
  remove(id: string) {
    return authenticatedRequest<void>(`/events/${id}`, { method: "DELETE" });
  },
  updateStatus(id: string, status: string) {
    return authenticatedRequest<Event>(`/events/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
  },
};

export const venuesApi = {
  findAll() {
    return authenticatedRequest<Venue[]>("/venues");
  },
};

export const categoriesApi = {
  findAll() {
    return request<Category[]>("/categories");
  },
};

export const ticketsApi = {
  findByEvent(eventId: string) {
    return authenticatedRequest<TicketType[]>(`/events/${eventId}/tickets`);
  },
  create(
    eventId: string,
    input: {
      name: string;
      price: number;
      quantity: number;
      minPerOrder?: number;
      maxPerOrder?: number;
    },
  ) {
    return authenticatedRequest<TicketType>(`/events/${eventId}/tickets`, {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  update(id: string, input: Record<string, unknown>) {
    return authenticatedRequest<TicketType>(`/tickets/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },
  remove(id: string) {
    return authenticatedRequest<void>(`/tickets/${id}`, { method: "DELETE" });
  },
};

export const authApi = {
  me() {
    return authenticatedRequest<User>("/auth/me");
  },
};

export type Organization = {
  id: string;
  name: string;
  slug: string;
  status: string;
  plan: string;
  balance: number;
  taxId?: string;
  legalName?: string;
  billingEmail?: string;
  monthlyEventLimit: number;
  maxActiveEvents: number;
  payouts?: {
    id: string;
    amount: number;
    status: string;
    note?: string;
    createdAt: string;
    paidAt?: string;
  }[];
};

export const organizationsApi = {
  getMine() {
    return authenticatedRequest<{ membershipRole: string; organization: Organization } | null>(
      "/organizations/me",
    );
  },
  updateMine(input: {
    name?: string;
    taxId?: string;
    legalName?: string;
    billingEmail?: string;
  }) {
    return authenticatedRequest<Organization>("/organizations/me", {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },
  requestPayout(amount: number, note?: string) {
    return authenticatedRequest("/organizations/payouts", {
      method: "POST",
      body: JSON.stringify({ amount, note }),
    });
  },
};
