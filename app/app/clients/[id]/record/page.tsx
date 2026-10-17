import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import PageHeader from "@/components/app/PageHeader";
import { FOCUS } from "@/components/app/features/ui";
import Favicon from "@/components/home/Favicon";
import { getCurrentUser } from "@/lib/auth";
import { getClient } from "@/lib/clients";
import { loadResults } from "@/lib/results";
import ResultsView from "@/components/app/results/ResultsView";

/* One brand's results — the record an agency can forward to its client. */
export default async function ClientRecordPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");

  const { id } = await params;
  const client = await getClient(id, user.id);
  if (!client) notFound();

  const report = await loadResults(user.id, client.domain);

  const brandLabel =
    client.displayName || client.brandName || client.domain;

  return (
    <div className="flex flex-col gap-6">
      {/* The breadcrumb sits outside PageHeader: its eyebrow renders inside a
          <p>, which can't contain a <nav>. */}
      <div className="flex flex-col gap-2">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-body-13 text-ink-muted">
            <li>
              <Link
                href="/app/clients"
                className={`-mx-1 inline-flex min-h-9 items-center rounded-[6px] px-1 text-ink-secondary underline-offset-4 transition-colors duration-150 hover:text-ink hover:underline ${FOCUS}`}
              >
                Brands
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="inline-flex items-center gap-2">
              <Favicon domain={client.domain} size={16} />
              {client.domain}
            </li>
          </ol>
        </nav>
        <PageHeader
          title={`Results for ${brandLabel}`}
          description="Before and after for every page published for this brand. The record an agency can show its client."
        />
      </div>

      <ResultsView report={report} brand={brandLabel} />
    </div>
  );
}

