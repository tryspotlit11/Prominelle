import type { ReactNode } from "react";
import {
  AnswerFragment,
  CrawlerFragment,
  FixFragment,
  MetricChips,
  ProveFragment,
  RankFragment,
  SearchMapFragment,
  SourcesFragment,
} from "@/components/site/fragments";
import Shot from "@/components/site/Shot";
import type { FragmentName } from "@/lib/docs/types";

/* Name → coded product fragment (one real scan, lib/demo-data.ts). Shared by
   docs figures and blog covers so both always show the real product UI. */
const FRAGMENTS: Record<FragmentName, () => ReactNode> = {
  answer: () => <AnswerFragment />,
  rank: () => <RankFragment />,
  sources: () => <SourcesFragment />,
  fix: () => <FixFragment />,
  prove: () => <ProveFragment />,
  trend: () => <Shot name="card-trend" look="card" />,
  crawler: () => <CrawlerFragment />,
  searchmap: () => <SearchMapFragment />,
  chips: () => <MetricChips />,
};

export default function Fragment({ name }: { name: FragmentName }) {
  return <>{FRAGMENTS[name]()}</>;
}
