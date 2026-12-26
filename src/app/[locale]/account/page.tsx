import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/session";
import { AccountForm } from "@/components/auth/AccountForm";
import { alternatesFor } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("account");
  return {
    title: t("title"),
    robots: { index: false, follow: true },
    alternates: alternatesFor(locale, "/account"),
  };
}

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
