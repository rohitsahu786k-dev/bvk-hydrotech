import type { LucideIcon } from "lucide-react";
import { renewableEnergyShare, renewableEnergyStatement } from "./site-facts";
import {
  Building2,
  CalendarDays,
  CircleHelp,
  ClipboardList,
  Droplets,
  Factory,
  FileText,
  Filter,
  Flame,
  FlaskConical,
  Globe2,
  Layers,
  Leaf,
  Lightbulb,
  Network,
  Newspaper,
  Zap,
} from "lucide-react";

/**
 * The one navigation structure the global header renders — desktop mega menu
 * and mobile accordion both read from here.
 *
 * Deliberately free of imports from the page-content modules: the header is a
 * client component, and importing the content index would ship every page's
 * copy to the browser. Descriptions are short forms of each page's own hero
 * subtitle in content/pages, so they stay factual.
 */

export interface NavLink {
  label: string;
  /** One line of real specification, shown under the label in the mega menu. */
  spec: string;
  /** Three-to-five words, shown under the label in the mega menu. */
  tagline: string;
  href: string;
  description: string;
  icon: LucideIcon;
  /** Shown only once a case study is published in WordPress. */
  needsCaseStudies?: boolean;
}

export interface NavGroup {
  title: string;
  /** Show the link names only, without the line under each. */
  hideTaglines?: boolean;
  links: NavLink[];
}

export interface NavFeature {
  eyebrow: string;
  title: string;
  text: string;
  href: string;
  cta: string;
  image: string;
}

export interface NavItem {
  key: string;
  label: string;
  /** A logo shown beside the links of the open menu. */
  logo?: { src: string; alt: string; width: number; height: number };
  /** One sentence under the menu title in the desktop panel. */
  blurb: string;
  groups: NavGroup[];
  feature: NavFeature;
}

/** The menu to show; Case Studies stays hidden until one is published. */
export function visibleNavigation(hasCaseStudies: boolean): NavItem[] {
  if (hasCaseStudies) return navigation;
  return navigation.map((item) => ({
    ...item,
    groups: item.groups.map((group) => ({
      ...group,
      links: group.links.filter((link) => !link.needsCaseStudies),
    })),
  }));
}

export const navigation: NavItem[] = [
  {
    key: "solutions",
    label: "Our Solutions",
    blurb: "Mesh and components for hydrogen and industry.",
    groups: [
      {
        title: "Our Solutions",
        links: [
          {
            label: "Electrode Solutions",
            href: "/woven-mesh-solutions",
            tagline: "Precision woven mesh",
            spec: "Controlled aperture · filtration · electrode support",
            description: "A stable, repeatable opening for rated filtration and electrode support.",
            icon: Layers,
          },
          {
            label: "Elastic Element",
            href: "/knitted-mesh-solutions",
            tagline: "Knitted mesh / GDL",
            spec: "Construction and geometry reviewed to drawing",
            description: "Single, double and multi-end knits for stacks, GDLs and elastic elements.",
            icon: Network,
          },
          {
            label: "Coated Electrodes",
            href: "/coated-electrodes",
            tagline: "Specialty coating built to your stack",
            spec: "Woven substrates · catalytic coatings · application-specific design",
            description: "High-performance woven wire mesh electrodes with advanced catalytic coatings.",
            icon: FlaskConical,
          },
        ],
      },
      {
        title: "Applications",
        hideTaglines: true,
        links: [
          {
            label: "Electrolyser Component Solutions",
            href: "/electrolyser-solutions",
            tagline: "Mesh for green hydrogen",
            spec: "Metal mesh · electrode substrates · alkaline",
            description: "Mesh materials and precision components for hydrogen production.",
            icon: Droplets,
          },
          {
            label: "Fuel Cell Component Solutions",
            href: "/fuel-cell-solutions",
            tagline: "Application-reviewed components",
            spec: "Gas diffusion · current collection · electrode support",
            description: "Mesh components reviewed against the fuel-cell architecture and operating duty.",
            icon: Zap,
          },
          {
            label: "Filter Solutions",
            href: "/filter-solutions",
            tagline: "Hydrogen purification filters",
            spec: "Woven mesh · purification · custom filter components",
            description: "Woven-mesh filters for hydrogen purification and approved industrial applications.",
            icon: Filter,
          },
        ],
      },
    ],
    feature: {
      eyebrow: "Featured",
      title: "Precision mesh for green hydrogen electrolysers",
      text: "Nickel 201/202, titanium and stainless steel, with large single-piece diameters.",
      href: "/electrolyser-solutions",
      cta: "Explore electrolyser solutions",
      image: "/bvk-assets/hydrogen-pro-stack3.jpg",
    },
  },
  {
    key: "capabilities",
    label: "Capabilities",
    blurb: "From engineering to prototype, under one roof.",
    groups: [
      {
        title: "How we make it",
        links: [
          {
            label: "Engineering & Manufacturing",
            href: "/engineering-manufacturing",
            tagline: "Integrated weaving plant",
            spec: "Integrated weaving · treatment · inspection",
            description: "An integrated weaving plant with Industry 4.0 process control.",
            icon: Factory,
          },
          {
            label: "Process & Treatments",
            href: "/process-treatments",
            tagline: "Annealing, coating, cutting",
            spec: "Four treatments · nine manufacturing processes",
            description: "Annealing, coating, forming and cutting — a roll becomes a component.",
            icon: Flame,
          },
          {
            label: "R&D, CFD & Prototyping",
            href: "/rd-cfd-prototyping",
            tagline: "Evidence before tooling",
            spec: "CFD · prototyping · application testing",
            description: "Choose the mesh on evidence before you commit to tooling and volume.",
            icon: FlaskConical,
          },
        ],
      },
    ],
    feature: {
      eyebrow: "In the plant",
      title: "The fiftieth delivery matches the first",
      text: "Integrated weaving, finishing and quality control under one roof.",
      href: "/engineering-manufacturing",
      cta: "See our manufacturing",
      image: "/bvk-assets/annealing.jpg",
    },
  },
  {
    key: "company",
    label: "About",
    // Marketing will supply the official file; this is a copy of the one in the media library.
    logo: { src: "/bvk-assets/group-logos/bvk-group-logo.png", alt: "BVK Group", width: 321, height: 168 },
    blurb: "A BVK Group company from Jaipur, weaving technical mesh since 1963.",
    groups: [
      {
        title: "BVK Hydrotech",
        links: [
          {
            label: "About BVK Hydrotech",
            href: "/about",
            tagline: "Jaipur, weaving since 1963",
            spec: "Since 1963 · 2M+ sqm weaving capacity · 650+ MT a year",
            description: "A BVK Group company from Jaipur, weaving technical mesh since 1963.",
            icon: Building2,
          },
          {
            label: "Industries & Applications",
            href: "/industries-applications",
            tagline: "Ten industries, 25+ countries",
            spec: "Ten industries · exporting to 25+ countries",
            description: "Ten industries, one mesh capability, exporting to 25+ countries.",
            icon: Globe2,
          },
          {
            label: "Fairs & Events",
            href: "/events",
            tagline: "Meet us at the next fair",
            spec: "Trade fairs · conferences · book an appointment",
            description: "Where BVK Hydrotech exhibits next, and how to book a time with our engineers.",
            icon: CalendarDays,
          },
          {
            label: "Sustainability",
            href: "/sustainability",
            tagline: `${renewableEnergyShare} renewable energy`,
            spec: `${renewableEnergyShare} renewable-energy consumption`,
            description: renewableEnergyStatement,
            icon: Leaf,
          },
        ],
      },
    ],
    feature: {
      eyebrow: "Since 1963",
      title: "Six decades of filtration discipline",
      text: "Now applied to green hydrogen and fuel cells.",
      href: "/about",
      cta: "Read our story",
      image: "/bvk-assets/factory-worker.jpg",
    },
  },
  {
    key: "resources",
    label: "Resources",
    blurb: "Brochures, technical insight and answers for vendor qualification.",
    groups: [
      {
        title: "Learn and download",
        links: [
          {
            label: "Resources / Downloads",
            href: "/resources",
            tagline: "Brochures and certificates",
            spec: "Brochures · certificates · compliance declarations",
            description: "Approved brochures and technical literature for vendor qualification.",
            icon: FileText,
          },
          {
            label: "Case Studies",
            href: "/case-studies",
            tagline: "Data and specifications",
            spec: "Application · specification · result",
            description: "Data-driven, specification-based project studies.",
            icon: ClipboardList,
            needsCaseStudies: true,
          },
          {
            label: "Insights / Knowledge Center",
            href: "/insights",
            tagline: "Mesh decisions explained",
            spec: "Material choice · geometry · treatment · validation",
            description: "How mesh decisions are made: alloy, geometry and validation.",
            icon: Lightbulb,
          },
          {
            label: "Blog",
            href: "/blog",
            tagline: "Articles from our engineers",
            spec: "Materials · construction · treatment · validation",
            description: "Articles on mesh materials, construction and validation.",
            icon: Newspaper,
          },
          {
            label: "FAQs",
            href: "/faqs",
            tagline: "Answers before you quote",
            spec: "Materials · capability · certifications · enquiry inputs",
            description: "Materials, mesh types, certifications and what we need to quote.",
            icon: CircleHelp,
          },
        ],
      },
    ],
    feature: {
      eyebrow: "Technical literature",
      title: "Brochures for your engineering review",
      text: "Download the approved documents and circulate them internally.",
      href: "/resources",
      cta: "Browse downloads",
      image: "/bvk-assets/knitted-tube-1.jpg",
    },
  },
];

/**
 * The credential strip along the bottom of every mega menu panel.
 *
 * It does two jobs: it puts the company's hard numbers in front of a buyer on
 * every menu open, and it gives the three-link menus enough weight that the
 * panel does not read as half empty.
 */
export const navCredentials: { value: string; label: string }[] = [
  { value: "1963", label: "weaving since" },
  { value: "25+", label: "export countries" },
  { value: "650+ MT", label: "metal a year" },
];

export const navStandards = "Current qualification documents available on request";
