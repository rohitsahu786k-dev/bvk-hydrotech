/**
 * Copy for the homepage sections that are authored in the repository.
 *
 * Every line is taken from BVK's own collateral (Green Energy Brochure,
 * Knitted Mesh Brochure, Green Hydrogen leaflet) or from the page content in
 * content/pages — nothing is estimated. Images are in public/bvk-assets.
 */

import type { IconName } from "@/lib/content/icons";

export interface DuoCard {
  eyebrow: string;
  title: string;
  text: string;
  points: { text: string; icon: IconName }[];
  href: string;
  cta: string;
  image: string;
}

/**
 * Lead section, first after the hero: the two product families.
 * No spec values on these cards.
 */
export const leadCards: DuoCard[] = [
  {
    eyebrow: "Electrodes",
    title: "Electrodes",
    text: "Precision woven mesh for alkaline and AEM electrolyser stacks.",
    points: [],
    href: "/woven-mesh-solutions",
    cta: "Explore electrode solutions",
    image: "/bvk-assets/woven-mesh/woven-roll.webp",
  },
  {
    eyebrow: "Knitted Mesh",
    title: "Knitted Mesh",
    text: "Knitted mesh as elastic elements and GDL, formed from interlocking loops.",
    points: [],
    href: "/knitted-mesh-solutions",
    cta: "Explore elastic elements",
    image: "/bvk-assets/knitted-mesh/02_Knitted_Wire_Mesh_Industrial_Closeup.webp",
  },
];

/**
 * Applications section. Fuel Cell Component Solutions is left out until the
 * Product Manager confirms its scope.
 */
export const applicationCards: DuoCard[] = [
  {
    eyebrow: "Electrolysers",
    title: "Electrolyser Component Solutions",
    text: "Precision woven and knitted mesh for alkaline and AEM electrolyser stacks.",
    points: [
      { text: "Electrode substrates and catalyst support", icon: "layers" },
      { text: "MEAs and GDLs", icon: "wind" },
      { text: "Current collection and distribution", icon: "zap" },
      { text: "Metal elastic elements and separators", icon: "atom" },
    ],
    href: "/electrolyser-solutions",
    cta: "Explore electrolysers",
    image: "/bvk-assets/02-electrolyser-solutions.webp",
  },
  {
    eyebrow: "Filters",
    title: "Filter Solutions",
    text: "Filters for hydrogen purification.",
    points: [],
    href: "/filter-solutions",
    cta: "Explore filter solutions",
    image: "/bvk-assets/filtration/metal-mesh-filter-element-flanged-housing.webp",
  },
];

export interface MaterialCard {
  symbol: string;
  title: string;
  text: string;
  href: string;
}

export const materials: MaterialCard[] = [
  {
    symbol: "Ni",
    title: "Nickel Mesh",
    text: "Nickel 201/202 in knitted mesh for alkaline electrolyser stacks, and Ni 99.6, Ni 99.2 and LC-Ni 99.2 in woven mesh.",
    href: "/knitted-mesh-solutions",
  },
  {
    symbol: "SS",
    title: "Stainless Steel Mesh",
    text: "Grades 304, 304L, 316, 316L, 314 and 904L, in woven and knitted forms.",
    href: "/woven-mesh-solutions",
  },
  {
    symbol: "Ti",
    title: "Titanium Mesh",
    text: "Knitted titanium mesh for electrolyser stacks, alongside nickel and stainless steel.",
    href: "/knitted-mesh-solutions",
  },
  {
    symbol: "+",
    title: "Custom Mesh Engineering",
    text: "Knitted and formed mesh components developed around application requirements and drawings.",
    href: "/precision-mesh-solutions",
  },
];


export interface RndItem {
  title: string;
  text: string;
}

export const rndItems: RndItem[] = [
  {
    title: "Testing",
    text: "Computational Fluid Dynamics analysis, grain-structure examination, air-permeability topography and stress testing.",
  },
  {
    title: "Quality checks",
    text: "Light-box and video inspection with custom-made testing equipment.",
  },
  {
    title: "Production records",
    text: "Documented process and quality-control plans support repeatable production.",
  },
  {
    title: "R&D support",
    text: "Application-led development, prototyping and project-specific technical review.",
  },
];

export interface ApplicationItem {
  title: string;
  text: string;
  href: string;
}

export const applicationItems: ApplicationItem[] = [
  {
    title: "Hydrogen Production",
    text: "Electrolyser stack cores, MEAs, GDLs and elastic elements.",
    href: "/electrolyser-solutions",
  },
  {
    title: "Fuel Cells",
    text: "Electrode components reviewed against the fuel-cell architecture and duty.",
    href: "/fuel-cell-solutions",
  },
  {
    title: "Industrial Filtration",
    text: "Filtration and separation mesh across process industries.",
    href: "/filter-solutions",
  },
  {
    title: "Electrochemical Systems",
    text: "Electrode substrates, catalyst support and current collection.",
    href: "/energy-clean-tech",
  },
  {
    title: "Custom Industrial Components",
    text: "Laser-cut, die-cut, corrugated and flattened parts to drawing.",
    href: "/precision-mesh-solutions",
  },
];
