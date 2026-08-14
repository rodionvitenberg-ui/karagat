import { PageContent } from "@/components/PageContent";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { renderGalleryHtml } from "../../../../content/gallery-render";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "gallery" });
  return {
    title: t("meta.title"),
    description: t("meta.description"),
  };
}

export default async function GalleryPage() {
  const t = await getTranslations("gallery");
  const html = renderGalleryHtml((key) => t(key));
  return <PageContent html={html} />;
}
