import { LoginForm } from "@/components/auth/LoginForm";

export const dynamic = "force-dynamic";

export const metadata = { title: "Connexion — Enfance-Famille" };

export default function LoginPage() {
  return (
    <div className="flex items-start justify-center px-6 pt-16">
      <LoginForm />
    </div>
  );
}
