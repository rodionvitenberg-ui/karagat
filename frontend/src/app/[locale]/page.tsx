import { PageContent } from "@/components/PageContent";
import { getTranslations } from "next-intl/server";
import { renderHomeHtml } from "../../../content/home-render";

export default async function HomePage() {
  const t = await getTranslations("home");
  const html = renderHomeHtml((key) => t(key));
  return <PageContent html={html} />;
}
