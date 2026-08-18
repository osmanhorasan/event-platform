import { GuestRoute } from "@/components/auth/guest-route";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <GuestRoute>
      <main className="flex min-h-screen items-center justify-center p-6">
        <LoginForm />
      </main>
    </GuestRoute>
  );
}
