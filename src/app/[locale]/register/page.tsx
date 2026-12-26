import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { alternatesFor } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("auth");
  return {
    title: t("registerTitle"),
    alternates: alternatesFor(locale, "/register"),
  };
}

export default function RegisterPage() {
  return (
    <div className="flex items-start justify-center px-6 pt-16">
      <RegisterForm />
    </div>
  );
}
