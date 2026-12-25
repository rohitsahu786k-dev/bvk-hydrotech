import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import PageHero from "@/components/sections/PageHero";
import { JsonLd, breadcrumbSchema, plainText } from "@/lib/seo/jsonLd";
import { OG_DEFAULT } from "@/lib/seo/defaults";
import { getCaseStudies } from "@/lib/wordpress/case-studies";

export const revalidate = 300;

const title = "Case Studies | BVK Hydrotech";
const description = "Application, specification and result for precision mesh projects by BVK Hydrotech.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/case-studies" },
  openGraph: { type: "website", url: "/case-studies", title, description, images: [OG_DEFAULT] },
};

export default async function CaseStudiesPage() {
  const studies = await getCaseStudies();
  // Unpublished until marketing adds the first case study in WordPress.
  if (studies.length === 0) notFound();

  return (
    <>
      <JsonLd data={breadcrumbSchema("Case Studies", "case-studies")} />
      <PageHero title="Case Studies" hero={{ badge: "Resources", subtitle: description, image: null }} />

      <section className="section bg-surface">
        <ul className="shell grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {studies.map((study) => {
            const image = study.featuredImage?.node;
            const details = study.caseStudyDetails;
            const summary = plainText(study.excerpt || details?.results || "");
            return (
              <li key={study.slug} className="min-w-0">
                <Link
                  href={`/case-studies/${study.slug}`}
                  className="card-light group flex h-full flex-col overflow-hidden"
                >
                  {image && (
                    <div className="relative aspect-16/9 w-full overflow-hidden bg-surface-raised">
                      <Image
                        src={image.sourceUrl}
                        alt={image.altText ?? ""}
                        fill
                        sizes="(min-width: 1024px) 30vw, (min-width: 768px) 46vw, 100vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-7">
                    {details?.clientIndustry && (
                      <p className="eyebrow text-brand-deep">{details.clientIndustry}</p>
                    )}
                    <h2 className="pt-3 font-display text-lg leading-snug text-ink">{plainText(study.title)}</h2>
                    {summary && <p className="line-clamp-4 pt-2.5 text-sm leading-relaxed text-grey">{summary}</p>}
                    <span className="mt-auto flex items-center gap-2 pt-7 text-[0.8125rem] font-semibold text-brand-deep">
                      Read the case study
                      <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
