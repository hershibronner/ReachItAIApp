import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { publicationById } from "@/lib/publications";
import { audienceName, categoryName, marketName } from "@/lib/taxonomy";
import { usd } from "@/lib/format";
import { Badge, Card, CardHeader, DataTag, Monogram, Page, SampleNotice } from "@/components/ui";

const FREQ = { weekly: "Weekly", biweekly: "Every two weeks", monthly: "Monthly" };
const INV = { open: "Generally available", limited: "Limited", waitlist: "Waitlist" };

function Row({ label, children, status }: { label: string; children: React.ReactNode; status?: Parameters<typeof DataTag>[0]["status"] }) {
  return (
    <div className="grid grid-cols-[140px_1fr] gap-4 px-5 py-3 text-[13px]">
      <dt className="text-ink-3">{label}</dt>
      <dd className="flex flex-wrap items-center gap-2">
        {children}
        {status && <DataTag status={status} />}
      </dd>
    </div>
  );
}

export default async function PublicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = publicationById(id);
  if (!p) notFound();
  return (
    <Page>
      <Link href="/publications" className="inline-flex items-center gap-1.5 text-[13px] text-ink-3 hover:text-ink">
        <ArrowLeft size={14} /> Publications
      </Link>
      <div className="mt-5 flex items-start gap-4">
        <Monogram text={p.monogram} color={p.brandColor} size={52} />
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-[24px] leading-tight font-semibold tracking-[-0.02em]">{p.name}</h1>
            {p.fictional && <Badge>Fictional</Badge>}
          </div>
          <p className="mt-1 max-w-2xl text-[13.5px] text-ink-2">{p.description}</p>
          <p className="mt-1 text-[12px] text-ink-3">Logo not provided — monogram shown.</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Profile" />
            <dl className="divide-y divide-line">
              <Row label="Type">
                <span className="capitalize">{p.kind}</span>
              </Row>
              <Row label="Frequency">{FREQ[p.frequency]}</Row>
              <Row label="Core distribution" status={p.distribution.status}>
                {p.distribution.national ? "Wide distribution across many communities" : p.distribution.primary.map(marketName).join(", ") || "—"}
              </Row>
              {p.distribution.secondary.length > 0 && (
                <Row label="Partial distribution" status={p.distribution.status}>
                  {p.distribution.secondary.map(marketName).join(", ")}
                </Row>
              )}
              <Row label="How it reaches readers">{p.distribution.method}</Row>
              <Row label="Audience" status={p.audienceStatus}>
                {p.audiences.map((a) => (
                  <span key={a.tag} className={a.strength === "primary" ? "font-medium" : "text-ink-2"}>
                    {audienceName(a.tag)}
                    {a.strength === "secondary" ? " (secondary)" : ""}
                    {a !== p.audiences[p.audiences.length - 1] ? "," : ""}
                  </span>
                ))}
              </Row>
              <Row label="Readership" status={p.readership.status}>
                {p.readership.value != null ? p.readership.value.toLocaleString() : <span className="text-ink-3">Not verified — not used in recommendations</span>}
              </Row>
              <Row label="Good fit for">{p.categoryAffinity.map(categoryName).join(", ")}</Row>
            </dl>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader title="Ad formats & rates" description="Sizes and file requirements used for spec checks." />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-[13px]">
                <thead>
                  <tr className="border-b border-line text-left text-[12px] text-ink-3">
                    <th className="px-5 py-2.5 font-medium">Format</th>
                    <th className="px-3 py-2.5 font-medium">Size</th>
                    <th className="px-3 py-2.5 font-medium">Files</th>
                    <th className="px-5 py-2.5 text-right font-medium">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {p.formats.map((f) => (
                    <tr key={f.id}>
                      <td className="px-5 py-2.5">
                        <div className="font-medium">{f.name}</div>
                        <div className="text-[12px] text-ink-3 capitalize">{f.channel}</div>
                      </td>
                      <td className="tnum px-3 py-2.5 text-ink-2">
                        {f.dimensions ? `${f.dimensions.w} × ${f.dimensions.h} ${f.dimensions.unit}` : "—"}
                        {f.bleed && <div className="text-[12px] text-ink-3">Full bleed</div>}
                      </td>
                      <td className="px-3 py-2.5 text-ink-2">
                        {f.fileTypes.join(", ")}
                        {f.minDpi && <div className="text-[12px] text-ink-3">{f.minDpi} dpi</div>}
                      </td>
                      <td className="px-5 py-2.5 text-right">
                        <div className="tnum flex items-center justify-end gap-1.5 font-medium">
                          {f.price != null ? usd(f.price) : "—"} <DataTag status={f.priceStatus} />
                        </div>
                        <div className="text-[12px] text-ink-3">per {f.priceUnit}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Booking" />
            <dl className="divide-y divide-line">
              <Row label="Inventory" status={p.inventory.dataStatus}>
                {INV[p.inventory.status]}
              </Row>
              <Row label="Materials due">{p.materialsDeadline}</Row>
              <Row label="Submission">{p.submission.method === "email" ? "Email to ad ops" : "Manual fulfillment"}</Row>
            </dl>
            <p className="border-t border-line px-5 py-3 text-[12px] text-ink-3">{p.submission.note}</p>
          </Card>
          <Card>
            <CardHeader title="Contact" />
            <div className="px-5 py-4 text-[13px]">
              {p.contact.status === "missing" ? (
                <p className="text-ink-3">Contact details not yet verified. Our team handles submissions to this publication.</p>
              ) : (
                <div className="space-y-1">
                  {p.contact.name && <div>{p.contact.name}</div>}
                  {p.contact.email && <div className="text-ink-2">{p.contact.email}</div>}
                  <DataTag status={p.contact.status} />
                </div>
              )}
              {p.website && (
                <a href={p.website} target="_blank" rel="noreferrer" className="mt-2 block text-accent hover:underline">
                  {p.website}
                </a>
              )}
            </div>
          </Card>
          {p.notes.map((n) => (
            <SampleNotice key={n}>{n}</SampleNotice>
          ))}
        </div>
      </div>
    </Page>
  );
}
