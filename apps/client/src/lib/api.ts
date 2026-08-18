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
