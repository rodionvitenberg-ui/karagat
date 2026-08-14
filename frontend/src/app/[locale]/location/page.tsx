import { PageContent } from "@/components/PageContent";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { renderLocationHtml } from "../../../../content/location-render";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "location" });
  return {
    title: t("meta.title"),
    description: t("meta.description"),
  };
}

export default async function LocationPage() {
  const t = await getTranslations("location");
  const html = renderLocationHtml((key) => t(key));
  return <PageContent html={html} />;
}
