import type { Metadata } from "next";
import ToolPage from "@/components/tools/ToolPage";
import ToolRunner from "@/components/tools/ToolRunner";

export const metadata: Metadata = {
  title: "Organization Schema Generator (JSON-LD) | ReachRadar",
  description:
    "Free tool: generate valid Organization JSON-LD structured data for your site, so AI models can parse what your business is.",
};

export default function Page() {
  return (
    <ToolPage
      eyebrow="free tool"
      title="Organization schema generator"
      lede="Structured data tells machines what your business is in a format they don't have to guess at. We read your homepage and generate valid Organization JSON-LD, ready to paste into your <head>."
      honesty="This generates valid Organization schema from your title and meta description. Schema helps machines parse your site; it is not a ranking or citation guarantee. If you already have JSON-LD on the page, merge rather than duplicate — two Organization blocks is worse than one."
    >
      <ToolRunner tool="schema-generator" cta="Generate schema" />
    </ToolPage>
  );
}
