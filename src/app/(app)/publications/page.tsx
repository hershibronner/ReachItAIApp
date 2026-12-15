import { PUBLICATIONS } from "@/lib/publications";
import { Page, PageHeader, SampleNotice } from "@/components/ui";
import { PublicationDirectory } from "@/components/PublicationDirectory";

export default function Publications() {
  return (
    <Page wide>
      <PageHeader
        title="Publications"
        description="The media database behind every recommendation: where each publication distributes, who reads it, what it costs, and how sure we are of each fact."
      />
      <div className="mt-5">
        <SampleNotice>
          All {PUBLICATIONS.length} profiles are sample data. Rates, distribution and audience are placeholders until verified with each publisher; readership is
          not provided for any publication. Records marked “Fictional” are invented for demonstration.
        </SampleNotice>
      </div>
      <PublicationDirectory />
    </Page>
  );
}
