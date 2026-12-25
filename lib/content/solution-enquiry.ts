const solutions: ReadonlyMap<string, string> = new Map([
  ["electrolyser-solutions", "Electrolyser Component Solutions"],
  ["fuel-cell-solutions", "Fuel Cell Component Solutions"],
  ["filter-solutions", "Filter Solutions"],
  ["woven-mesh-solutions", "Electrode Solutions"],
  ["knitted-mesh-solutions", "Elastic Element"],
  ["coated-electrodes", "Coated Electrodes"],
]);

export function getSolutionEnquiry(slug: string | null) {
  if (!slug) return undefined;
  if (slug === "industrial-filtration") slug = "filter-solutions";
  if (slug === "catalyst-coated-electrodes") slug = "coated-electrodes";
  const title = solutions.get(slug);
  if (!title) return undefined;

  return {
    title,
    sourcePath: `/${slug}`,
    href: `/contact?solution=${slug}#enquiry`,
  };
}
