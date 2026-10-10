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
  TrendFragment,
} from "@/components/site/fragments";
import type { FragmentName } from "@/lib/docs/types";

/* Name → coded product fragment (fictional, labelled sample data). Shared by
   docs figures and blog covers so both always show the real product UI. */
const FRAGMENTS: Record<FragmentName, () => ReactNode> = {
  answer: () => <AnswerFragment />,
  rank: () => <RankFragment />,
  sources: () => <SourcesFragment />,
  fix: () => <FixFragment />,
  prove: () => <ProveFragment />,
  trend: () => <TrendFragment />,
  crawler: () => <CrawlerFragment />,
  searchmap: () => <SearchMapFragment />,
  chips: () => <MetricChips />,
};

export default function Fragment({ name }: { name: FragmentName }) {
  return <>{FRAGMENTS[name]()}</>;
}
