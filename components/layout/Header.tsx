"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { navCredentials, navStandards, visibleNavigation, type NavItem } from "@/content/navigation";
import { formatWhatsAppLink } from "@/lib/utils";

/**
 * The one header for the whole site.
 *
 * Always on a white surface with the coloured wordmark.
 */

const LOGO = "/bvk-assets/bvk-hydrotech-logo.png";
const HOVER_CLOSE_MS = 140;
/** Used when no WhatsApp number is set in WordPress. */
const WHATSAPP_FALLBACK = "+91 141 7105151";

interface HeaderProps {
  hasCaseStudies?: boolean;
  whatsapp?: string | null;
}

export default function Header({ hasCaseStudies = false, whatsapp }: HeaderProps) {
  const expertHref = formatWhatsAppLink(whatsapp || WHATSAPP_FALLBACK);
  const navigation = visibleNavigation(hasCaseStudies);
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);

  // The open menu is stored with the path it was opened on, so navigating
  // closes it without an effect that has to reset state.
  const [menu, setMenu] = useState<{ key: string | null; path: string }>({ key: null, path: "" });
  const openKey = menu.path === pathname ? menu.key : null;
  const openItem = navigation.find((item) => item.key === openKey) ?? null;
  const setOpenKey = (key: string | null) => setMenu({ key, path: pathname });

  const wrapRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpenKey(null), HOVER_CLOSE_MS);
  };

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Close the desktop panel on an outside press.
  useEffect(() => {
    if (!openKey) return;
    const onPress = (event: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setMenu({ key: null, path: pathname });
      }
    };
    document.addEventListener("pointerdown", onPress);
    return () => document.removeEventListener("pointerdown", onPress);
  }, [openKey, pathname]);

  useEffect(() => () => cancelClose(), []);

  const isActive = (item: NavItem) =>
    item.groups.some((group) => group.links.some((link) => link.href === pathname));

  const closeMobile = () => {
    setMobileOpen(false);
    setMobileSection(null);
  };

  return (
    <header
      style={{ top: "var(--announce-offset, 0px)" }}
      className="fixed inset-x-0 z-50 border-b border-hairline bg-surface shadow-[0_8px_24px_-18px_rgb(0_0_0/0.35)]"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpenKey(null);
          if (mobileOpen) closeMobile();
        }
      }}
    >
      <div ref={wrapRef} className="relative" onPointerLeave={(e) => e.pointerType === "mouse" && scheduleClose()}>
        <div className="shell flex h-16 items-center justify-between gap-6 lg:h-[4.5rem]">
          <Link
            href="/"
            className="shrink-0"
            aria-label="BVK Hydrotech — home"
            onClick={(event) => {
              closeMobile();
              // Already on the homepage Next does not scroll, so go to the top ourselves.
              if (pathname === "/") {
                event.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
          >
            <Image
              src={LOGO}
              alt="BVK Hydrotech, a BVK Group company"
              width={517}
              height={285}
              priority
              className="h-11 w-auto lg:h-12"
            />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 xl:flex">
            {navigation.map((item) => {
              const open = openKey === item.key;
              const active = isActive(item);
              return (
                <div
                  key={item.key}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse") return;
                    cancelClose();
                    setOpenKey(item.key);
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-haspopup="true"
                    aria-controls={`mega-${item.key}`}
                    onClick={() => setOpenKey(open ? null : item.key)}
                    className={`group relative inline-flex items-center gap-1.5 rounded-sm px-3.5 py-2.5 text-[0.9375rem] font-semibold transition-colors ${
                      open || active ? "text-brand-deep" : "text-black hover:text-brand-deep"
                    }`}
                  >
                    {item.label}
                    <ChevronDown
                      aria-hidden
                      className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                    />
                    <span
                      aria-hidden
                      className={`absolute inset-x-3.5 -bottom-0.5 h-0.5 origin-left bg-brand transition-transform duration-300 ${
                        open || active ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </button>
                </div>
              );
            })}
            <Link
              href="/contact"
              aria-current={pathname === "/contact" ? "page" : undefined}
              className={`rounded-sm px-3.5 py-2.5 text-[0.9375rem] font-semibold transition-colors ${
                pathname === "/contact" ? "text-brand-deep" : "text-black hover:text-brand-deep"
              }`}
            >
              Contact
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={expertHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-green hidden !px-5 !py-3 sm:inline-flex"
            >
              Talk to Expert
              <span className="sr-only">on WhatsApp (opens in a new tab)</span>
              <ArrowUpRight aria-hidden className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="flex h-11 w-11 items-center justify-center rounded-md border border-hairline text-black transition hover:border-brand-deep hover:text-brand-deep xl:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Desktop mega menu: a floating card — intro and links on the left,
            one feature tile on the right, a credential strip underneath. */}
        {openItem && (
          <>
            <div
              aria-hidden
              style={{ top: "calc(var(--announce-offset, 0px) + 4.5rem)" }}
              className="pointer-events-none fixed inset-x-0 bottom-0 hidden bg-ink/35 backdrop-blur-[2px] xl:block"
            />
            <div
              id={`mega-${openItem.key}`}
              onPointerEnter={(e) => e.pointerType === "mouse" && cancelClose()}
              className="mega-panel absolute inset-x-0 top-full hidden pt-3 xl:block"
            >
              <div className="shell">
                <div className="flex max-h-[75vh] flex-col overflow-hidden rounded-2xl border border-hairline bg-surface shadow-[0_32px_64px_-24px_rgb(0_0_0/0.4)]">
                  <div className="grid min-h-0 flex-1 overflow-y-auto xl:grid-cols-[minmax(0,1fr)_20rem]">
                    <div className="p-6">
                      <div className="mb-4 flex items-start justify-between gap-8">
                        <div>
                          {/* Skipped when a column below already carries the same name. */}
                          {!openItem.groups.some((group) => group.title === openItem.label) && (
                            <p className="font-display text-lg leading-tight text-ink">{openItem.label}</p>
                          )}
                        </div>
                        <span aria-hidden className="mt-2 hidden h-1 w-14 rounded-full bg-brand 2xl:block" />
                      </div>

                      <div className={openItem.logo ? "grid grid-cols-[minmax(0,1fr)_12rem] items-center gap-8" : undefined}>
                      <div
                        className="grid gap-x-6 gap-y-1"
                        style={{
                          gridTemplateColumns: `repeat(${openItem.groups.length === 1 ? 1 : openItem.groups.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {openItem.groups.map((group) => (
                          <div key={group.title}>
                            {openItem.groups.length > 1 && (
                              <p className="mb-1 px-2 text-[0.625rem] font-semibold uppercase tracking-wider text-grey-mid">
                                {group.title}
                              </p>
                            )}
                            <ul
                              className={
                                openItem.groups.length === 1
                                  ? `grid gap-x-6 gap-y-1 ${openItem.logo ? "grid-cols-2" : "grid-cols-3"}`
                                  : "space-y-1"
                              }
                            >
                              {group.links.map((link) => {
                                const current = pathname === link.href;
                                const Icon = link.icon;
                                return (
                                  <li key={link.href}>
                                    <Link
                                      href={link.href}
                                      aria-current={current ? "page" : undefined}
                                      className={`group flex ${group.hideTaglines ? "items-center" : "items-start"} gap-2.5 rounded-lg p-2 transition-colors ${
                                        current ? "bg-brand-wash" : "hover:bg-brand-wash/60 focus-visible:bg-brand-wash/60"
                                      }`}
                                    >
                                      <span
                                        aria-hidden
                                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors duration-200 ${
                                          current
                                            ? "bg-brand text-white"
                                            : "bg-brand-wash text-brand-deep group-hover:bg-brand group-hover:text-white"
                                        }`}
                                      >
                                        <Icon className="h-3.5 w-3.5" />
                                      </span>
                                      <span className="min-w-0 flex-1">
                                        <span
                                          className={`flex items-center gap-1.5 font-display text-[0.8125rem] leading-snug ${
                                            current ? "text-brand-deep" : "text-ink group-hover:text-brand-deep"
                                          }`}
                                        >
                                          {link.label}
                                          <ArrowRight
                                            aria-hidden
                                            className="h-3 w-3 shrink-0 -translate-x-1 opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                                          />
                                        </span>
                                        {!group.hideTaglines && (
                                          <span className="mt-0.5 block text-[0.6875rem] leading-snug text-grey">
                                            {link.tagline}
                                          </span>
                                        )}
                                      </span>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                      </div>
                      {openItem.logo && (
                        <div className="flex h-full items-center justify-center border-l border-hairline pl-8">
                          <Image
                            src={openItem.logo.src}
                            alt={openItem.logo.alt}
                            width={openItem.logo.width}
                            height={openItem.logo.height}
                            className="h-auto w-36"
                          />
                        </div>
                      )}
                      </div>
                    </div>

                    <Link
                      href={openItem.feature.href}
                      className="group relative isolate flex min-h-[13rem] flex-col justify-end overflow-hidden bg-ink p-5"
                    >
                      <Image
                        src={openItem.feature.image}
                        alt=""
                        fill
                        sizes="20rem"
                        className="-z-20 object-cover transition duration-700 group-hover:scale-105"
                      />
                      <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-ink/10" />
                      <span className="w-fit rounded-full bg-brand px-2.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wider text-white">
                        {openItem.feature.eyebrow}
                      </span>
                      <span className="mt-2.5 block font-display text-[0.9375rem] leading-snug text-white">
                        {openItem.feature.title}
                      </span>
                      <span className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-white">
                        {openItem.feature.cta}
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 transition-colors group-hover:bg-brand">
                          <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                        </span>
                      </span>
                    </Link>
                  </div>

                  <div className="flex items-center justify-between gap-8 shrink-0 border-t border-hairline bg-surface-raised px-6 py-2.5">
                    <div className="flex items-center gap-7">
                      {navCredentials.map((credential) => (
                        <span key={credential.value} className="flex items-baseline gap-2">
                          <span className="font-display text-sm text-brand-deep">{credential.value}</span>
                          <span className="text-[0.6875rem] text-grey">{credential.label}</span>
                        </span>
                      ))}
                      <span aria-hidden className="h-4 w-px bg-hairline" />
                      <span className="text-[0.6875rem] text-grey">{navStandards}</span>
                    </div>
                    <Link
                      href="/contact?stage=rfq#enquiry"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-deep transition-colors hover:text-brand-dim"
                    >
                      Request a technical RFQ
                      <ArrowUpRight aria-hidden className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Mobile / tablet navigation */}
      <div
        id="mobile-nav"
        hidden={!mobileOpen}
        style={{ top: "calc(var(--announce-offset, 0px) + 4rem)" }}
        className="fixed inset-x-0 bottom-0 overflow-y-auto border-t border-hairline bg-surface xl:hidden"
      >
        <nav aria-label="Primary (mobile)" className="shell flex flex-col py-4">
          {navigation.map((item) => {
            const open = mobileSection === item.key;
            return (
              <div key={item.key} className="border-b border-hairline">
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`mobile-${item.key}`}
                  onClick={() => setMobileSection(open ? null : item.key)}
                  className="flex w-full items-center justify-between py-4 text-left text-base font-bold text-black"
                >
                  <span className={open ? "text-brand-deep" : undefined}>{item.label}</span>
                  <ChevronDown
                    aria-hidden
                    className={`h-5 w-5 text-grey transition-transform ${open ? "rotate-180 text-brand-deep" : ""}`}
                  />
                </button>
                <div id={`mobile-${item.key}`} hidden={!open} className="pb-4">
                  {item.logo && (
                    <Image
                      src={item.logo.src}
                      alt={item.logo.alt}
                      width={item.logo.width}
                      height={item.logo.height}
                      className="mx-1 mb-2 h-9 w-auto"
                    />
                  )}
                  {item.groups.map((group) => (
                    <div key={group.title} className="mt-1">
                      {item.groups.length > 1 && (
                        <p className="px-1 pb-1 pt-3 text-xs font-semibold uppercase text-grey-mid">
                          {group.title}
                        </p>
                      )}
                      <ul>
                        {group.links.map((link) => {
                          const Icon = link.icon;
                          return (
                            <li key={link.href}>
                              <Link
                                href={link.href}
                                onClick={closeMobile}
                                className={`group flex ${group.hideTaglines ? "items-center" : "items-start"} gap-3 rounded-md px-1 py-2.5`}
                              >
                                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand-wash text-brand-deep">
                                  <Icon aria-hidden className="h-4 w-4" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-[0.9375rem] font-medium text-black group-hover:text-brand-deep">
                                    {link.label}
                                  </span>
                                  {!group.hideTaglines && (
                                    <span className="mt-0.5 block text-xs leading-snug text-grey">
                                      {link.tagline}
                                    </span>
                                  )}
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          <Link
            href="/contact"
            onClick={closeMobile}
            className="border-b border-hairline py-4 text-base font-bold text-black"
          >
            Contact
          </Link>
          <a
            href={expertHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMobile}
            className="btn btn-green mt-6"
          >
            Talk to Expert
            <span className="sr-only">on WhatsApp (opens in a new tab)</span>
            <ArrowUpRight aria-hidden className="h-4 w-4" />
          </a>
        </nav>
      </div>
    </header>
  );
}
