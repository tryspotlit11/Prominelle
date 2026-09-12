import type { Metadata } from "next";
import ToolPage from "@/components/tools/ToolPage";
import ToolRunner from "@/components/tools/ToolRunner";

export const metadata: Metadata = {
  title: "llms.txt Generator | ReachRadar",
  description:
    "Free tool: generate an llms.txt file for your site — the emerging standard for telling AI models what your business does and where the good pages are.",
};

export default function Page() {
  return (
    <ToolPage
      eyebrow="free tool"
      title="llms.txt generator"
      lede="llms.txt is an emerging convention for telling AI models what your site is and which pages matter. We read your homepage and draft one you can edit and publish at /llms.txt."
      honesty="llms.txt is a proposed standard, not a ratified one, and adoption by AI providers is uneven — publishing it is cheap but not guaranteed to be read. We draft this from your homepage title and meta description, so check the wording before you publish it."
    >
      <ToolRunner tool="llms-txt" cta="Generate llms.txt" />
    </ToolPage>
  );
}
