const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  error?: {
    message: string;
    statusCode?: number;
  };
  timestamp: string;
};

export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  user: User;
};

export type RegisterInput = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const body = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !body.success) {
    throw new Error(body.error?.message ?? "Bir hata oluştu.");
  }

  return body.data;
}

let refreshPromise: Promise<AuthResponse> | null = null;

async function refreshSession(): Promise<AuthResponse> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const refreshToken = sessionStorage.getItem("refreshToken");

    if (!refreshToken) {
      throw new Error("Refresh token bulunamadı.");
    }

    try {
      const response = await request<AuthResponse>("/auth/refresh", {
        method: "POST",
        body: JSON.stringify({
          refreshToken,
        }),
      });

      sessionStorage.setItem("accessToken", response.accessToken);

      sessionStorage.setItem("refreshToken", response.refreshToken);

      sessionStorage.setItem("user", JSON.stringify(response.user));

      return response;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

function clearSession() {
  sessionStorage.removeItem("accessToken");
  sessionStorage.removeItem("refreshToken");
  sessionStorage.removeItem("user");
}

async function authenticatedRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const accessToken = sessionStorage.getItem("accessToken");

  if (!accessToken) {
    throw new Error("Oturum bulunamadı.");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      ...options.headers,
    },
  });

  const body = (await response.json()) as ApiResponse<T>;

  if (response.status !== 401) {
    if (!response.ok || !body.success) {
      throw new Error(body.error?.message ?? "Bir hata oluştu.");
    }

    return body.data;
  }

  try {
    const refreshed = await refreshSession();

    const retryResponse = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${refreshed.accessToken}`,
        ...options.headers,
      },
    });

    const retryBody = (await retryResponse.json()) as ApiResponse<T>;

    if (!retryResponse.ok || !retryBody.success) {
      throw new Error(retryBody.error?.message ?? "Oturum yenilenemedi.");
    }

    return retryBody.data;
  } catch {
    clearSession();

    throw new Error("Oturum süresi doldu.");
  }
}

export const authApi = {
  register(input: RegisterInput) {
    return request<User>("/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  login(input: LoginInput) {
    return request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  me() {
    return authenticatedRequest<User>("/auth/me");
  },

  refresh(refreshToken: string) {
    return request<AuthResponse>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({
        refreshToken,
      }),
    });
  },

  logout(refreshToken: string) {
    return request<{ message: string }>("/auth/logout", {
      method: "POST",
      body: JSON.stringify({
        refreshToken,
      }),
    });
  },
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

export const categoriesApi = {
  findAll() {
    return request<Category[]>("/categories");
  },

  findBySlug(slug: string) {
    return request<Category>(`/categories/slug/${slug}`);
  },
};

export const eventsApi = {
  findAll(params?: { categoryId?: string; status?: string; featured?: string; search?: string; page?: number; limit?: number }) {
    const searchParams = new URLSearchParams();
    if (params?.categoryId) searchParams.set("categoryId", params.categoryId);
    if (params?.status) searchParams.set("status", params.status);
    if (params?.featured) searchParams.set("featured", params.featured);
    if (params?.search) searchParams.set("search", params.search);
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    const query = searchParams.toString();
    return request<EventListResponse>(`/events${query ? `?${query}` : ""}`);
  },

  findOne(idOrSlug: string) {
    return request<Event>(`/events/${idOrSlug}`);
  },
};

export const ordersApi = {
  create(input: { eventId: string; couponCode?: string; paymentMethod?: string; notes?: string; items: { ticketTypeId: string; quantity: number }[] }) {
    return authenticatedRequest<Order>("/orders", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  findAll(page?: number, limit?: number) {
    const params = new URLSearchParams();
    if (page) params.set("page", String(page));
    if (limit) params.set("limit", String(limit));
    const query = params.toString();
    return authenticatedRequest<OrderListResponse>(`/orders${query ? `?${query}` : ""}`);
  },

  findOne(id: string) {
    return authenticatedRequest<Order>(`/orders/${id}`);
  },
};

export const couponsApi = {
  validate(code: string, eventId?: string) {
    const params = new URLSearchParams({ code });
    if (eventId) params.set("eventId", eventId);
    return request<{ id: string; code: string; type: string; value: number; minAmount?: number }>(`/coupons/validate?${params.toString()}`);
  },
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
};
