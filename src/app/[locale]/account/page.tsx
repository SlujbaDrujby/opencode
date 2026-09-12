import { redirect } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/session";
import { AccountForm } from "@/components/auth/AccountForm";

export const dynamic = "force-dynamic";

export const metadata = { title: "Mon compte — Enfance-Famille" };

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const user = await getSessionUser();
  if (!user) {
    redirect({ href: "/login", locale });
  }

  return (
    <div className="flex items-start justify-center px-6 pt-16">
      <AccountForm email={user.email} />
    </div>
  );
}
