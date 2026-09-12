import { RegisterForm } from "@/components/auth/RegisterForm";

export const dynamic = "force-dynamic";

export const metadata = { title: "Inscription — Enfance-Famille" };

export default function RegisterPage() {
  return (
    <div className="flex items-start justify-center px-6 pt-16">
      <RegisterForm />
    </div>
  );
}
