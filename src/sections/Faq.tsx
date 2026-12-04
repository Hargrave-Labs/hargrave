import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '../hooks/useGSAP';
import { Container } from '../components/ui/Container';
import { cn } from '../lib/utils';
import { faqs, type FaqItem } from '../data/faq';

gsap.registerPlugin(ScrollTrigger);

// The FAQPage JSON-LD covers every question and lives on the home page only, so
// Google sees one FAQ page; /pricing shows some of the same questions without it.
const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
};

function Answer({ answer, link }: FaqItem) {
  const at = link ? answer.indexOf(link.text) : -1;
  if (!link || at === -1) return answer;

  return (
    <>
      {answer.slice(0, at)}
      <a href={link.href} className="text-zinc-900 underline underline-offset-2 hover:text-emerald-600">
        {link.text}
      </a>
      {answer.slice(at + link.text.length)}
    </>
  );
}

/** The question-and-answer accordion. Answers stay in the DOM when collapsed: <details> only hides them. */
export function FaqList({ items, className }: { items: FaqItem[]; className?: string }) {
  return (
    <div className={cn('max-w-3xl mx-auto border-t border-zinc-200', className)}>
      {items.map((faq) => (
        <details key={faq.question} className="group border-b border-zinc-200">
          <summary className="group/q flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-6 py-6 text-base sm:text-lg font-medium text-zinc-900 tracking-[-0.02em] leading-snug focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500 [&::-webkit-details-marker]:hidden">
            {faq.question}
            <span
              aria-hidden
              className="flex items-center justify-center w-8 h-8 rounded-full border border-zinc-300 text-zinc-500 shrink-0 transition-[transform,border-color,color] duration-200 ease-[var(--ease-out)] group-open:rotate-45 group-hover/q:border-emerald-500/40 group-hover/q:text-emerald-600"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </span>
          </summary>
          <p className="pb-6 pr-14 text-zinc-500 font-light leading-relaxed">
            <Answer {...faq} />
          </p>
        </details>
      ))}
    </div>
  );
}

export default function Faq() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (!ref.current) return;
    gsap.from(ref.current.querySelectorAll('.faq-anim'), {
      y: 20,
      opacity: 0,
      duration: 0.8,
      stagger: 0.15,
      ease: 'power3.out',
      scrollTrigger: { trigger: ref.current, start: 'top 80%' },
    });
  }, [], ref);

  return (
    <section id="faq" ref={ref} className="py-20 lg:py-28">
      {/* Escape "<" so the JSON can never close the script tag early. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
      />

      <Container>
        <h2 className="faq-anim text-center text-3xl sm:text-4xl lg:text-5xl font-semibold text-zinc-900 tracking-[-0.04em] leading-[1.05] text-balance">
          Questions we get asked
        </h2>

        <FaqList items={faqs} className="faq-anim mt-12 lg:mt-16" />
      </Container>
    </section>
  );
}
