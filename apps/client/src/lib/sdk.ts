import { createApiSdk } from "@repo/sdk";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

/** Shared SDK instance — prefer for new client calls; legacy helpers remain in api.ts */
export const apiSdk = createApiSdk({
  baseUrl: API_URL,
  credentials: "include",
  tokens: {
    getAccessToken: () =>
      typeof window === "undefined" ? null : sessionStorage.getItem("accessToken"),
    setAccessToken: (token) => {
      if (typeof window !== "undefined") sessionStorage.setItem("accessToken", token);
    },
    clearSession: () => {
      if (typeof window === "undefined") return;
      sessionStorage.removeItem("accessToken");
      sessionStorage.removeItem("user");
    },
    onUnauthorized: () => {
      if (typeof window !== "undefined") window.location.href = "/login";
    },
  },
});
