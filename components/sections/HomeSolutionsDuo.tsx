import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import type { DuoCard } from "@/content/home";
import { getIcon } from "@/lib/content/icons";
import SectionHeading from "./SectionHeading";

interface HomeSolutionsDuoProps {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
  cards: DuoCard[];
}

/**
 * Three cards in one row, picture above the copy, with the buttons lined up
 * along the bottom. Used for the Our Solutions and Applications sections on
 * the home page.
 */
export default function HomeSolutionsDuo({ id, eyebrow, title, description, action, cards }: HomeSolutionsDuoProps) {
  return (
    <section id={id} className="section scroll-mt-24 bg-surface-raised">
      <div className="shell">
        <SectionHeading
          tone="light"
          eyebrow={eyebrow}
          title={title}
          description={description}
          action={action}
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {cards.map((card) => (
            <article
              key={card.title}
              className="group flex flex-col overflow-hidden rounded-lg border border-hairline bg-surface transition-colors duration-300 hover:border-brand-deep/40"
            >
              <div className="relative h-64 w-full overflow-hidden sm:h-80 lg:h-64 xl:h-72">
                <Image
                  src={card.image}
                  alt={card.title}
                  fill
                  sizes="(min-width: 1024px) 31vw, 100vw"
                  className="object-cover object-[60%_50%] transition-transform duration-[1400ms] ease-out group-hover:scale-105"
                />
              </div>

              <div className="flex flex-1 flex-col items-start p-6 xl:p-8">
                <p className="eyebrow text-brand-deep">{card.eyebrow}</p>
                <h3 className="pt-3 font-display text-2xl leading-tight text-ink">
                  {card.title}
                </h3>
                <p className="pt-2 text-sm leading-relaxed text-grey">{card.text}</p>

                {card.points.length > 0 && (
                <ul className="mt-5 w-full divide-y divide-hairline">
                  {card.points.map((point) => {
                    const Icon = getIcon(point.icon);
                    return (
                      <li key={point.text} className="flex items-center gap-3 py-2.5 text-sm leading-snug text-ink">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-deep/10 text-brand-deep">
                          <Icon aria-hidden className="h-[1.1rem] w-[1.1rem]" />
                        </span>
                        {point.text}
                      </li>
                    );
                  })}
                </ul>
                )}

                <div className="mt-auto pt-6">
                  <Link href={card.href} className="btn btn-green w-fit">
                    {card.cta}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
