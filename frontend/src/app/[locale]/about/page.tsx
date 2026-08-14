import { PageContent } from "@/components/PageContent";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { renderAboutHtml } from "../../../../content/about-render";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return {
    title: t("meta.title"),
    description: t("meta.description"),
  };
}

export default async function AboutPage() {
  const t = await getTranslations("about");
  const html = renderAboutHtml((key) => t(key));
  return <PageContent html={html} />;
}
