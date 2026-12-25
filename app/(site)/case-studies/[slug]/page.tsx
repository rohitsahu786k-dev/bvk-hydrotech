import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import PageHero from "@/components/sections/PageHero";
import { JsonLd, breadcrumbSchema, plainText } from "@/lib/seo/jsonLd";
import { OG_DEFAULT } from "@/lib/seo/defaults";
import { getCaseStudies } from "@/lib/wordpress/case-studies";

export const revalidate = 300;

type PageProps = { params: Promise<{ slug: string }> };

const findStudy = async (slug: string) => (await getCaseStudies()).find((study) => study.slug === slug);

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = await findStudy(slug);
  if (!study) return {};
  const title = study.seo?.title || `${plainText(study.title)} | BVK Hydrotech`;
  const description = study.seo?.metaDesc || plainText(study.excerpt ?? "") || undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/case-studies/${slug}` },
    openGraph: {
      type: "article",
      url: `/case-studies/${slug}`,
      title,
      description,
      images: [study.featuredImage?.node?.sourceUrl ?? OG_DEFAULT.url],
    },
  };
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const study = await findStudy(slug);
  if (!study) notFound();

  const title = plainText(study.title);
  const details = study.caseStudyDetails;
  const image = study.featuredImage?.node;
  const facts = [
    ["Client", details?.clientName],
    ["Industry", details?.clientIndustry],
    ["Product supplied", details?.productSupplied],
    ["Location", details?.location],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));
  const sections = [
    ["Challenge", details?.challenge],
    ["Solution", details?.solution],
    ["Results", details?.results],
  ].filter((section): section is [string, string] => Boolean(section[1]));

  return (
    <>
      <JsonLd data={breadcrumbSchema(title, `case-studies/${slug}`)} />
      <PageHero
        title={title}
        hero={{ badge: "Case study", subtitle: plainText(study.excerpt ?? "") || null, image: null }}
      />

      <section className="section bg-surface">
        <div className="shell grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
          <div className="min-w-0">
            {image && (
              <Image
                src={image.sourceUrl}
                alt={image.altText ?? ""}
                width={1200}
                height={675}
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="mb-10 h-auto w-full rounded-lg"
              />
            )}
            {sections.map(([heading, html]) => (
              <div key={heading} className="mb-9">
                <h2 className="font-display text-2xl text-ink">{heading}</h2>
                <div className="rich-text mt-3" dangerouslySetInnerHTML={{ __html: html }} />
              </div>
            ))}
            {study.content && <div className="rich-text" dangerouslySetInnerHTML={{ __html: study.content }} />}
            <Link href="/case-studies" className="btn btn-outline-dark mt-10">
              <ArrowLeft aria-hidden className="h-4 w-4" />
              All case studies
            </Link>
          </div>

          {facts.length > 0 && (
            <dl className="h-fit divide-y divide-hairline rounded-lg border border-hairline bg-surface-raised px-6">
              {facts.map(([label, value]) => (
                <div key={label} className="py-4">
                  <dt className="text-xs font-semibold text-grey">{label}</dt>
                  <dd className="pt-1 text-sm text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>
    </>
  );
}
