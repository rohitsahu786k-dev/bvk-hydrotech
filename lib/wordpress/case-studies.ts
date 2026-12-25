import fetchGraphQL from "./graphql-client";
import type { WPCaseStudyDetails } from "./types";
import { rewriteMedia } from "@/lib/media";

export interface CaseStudy {
  slug: string;
  title: string;
  content?: string | null;
  excerpt?: string | null;
  modified?: string | null;
  featuredImage?: { node?: { sourceUrl: string; altText?: string | null } | null } | null;
  caseStudyDetails?: WPCaseStudyDetails | null;
  seo?: { title?: string | null; metaDesc?: string | null } | null;
}

const QUERY = `
  query CaseStudies {
    caseStudies(first: 50) {
      nodes {
        slug title content excerpt modified
        featuredImage { node { sourceUrl altText } }
        caseStudyDetails {
          clientName clientIndustry challenge solution results productSupplied location isFeatured
        }
        seo { title metaDesc }
      }
    }
  }
`;

/**
 * Published case studies, newest first. The page, the menu entry, the footer
 * link and the sitemap entry all stay hidden while this list is empty.
 */
export async function getCaseStudies(): Promise<CaseStudy[]> {
  try {
    const data = await fetchGraphQL<{ caseStudies: { nodes: CaseStudy[] } }>(QUERY, {
      revalidate: 300,
      tags: ["wp-case-studies"],
    });
    return rewriteMedia((data?.caseStudies?.nodes ?? []).filter((study) => study?.slug && study.title));
  } catch (error) {
    console.error("getCaseStudies failed:", error);
    return [];
  }
}
