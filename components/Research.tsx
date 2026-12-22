"use client";
import AnimatedSection from "./AnimatedSection";
import { type Lang, translations, researchData } from "@/lib/i18n";

function Tag({ label }: { label: string }) {
  return (
    <span className="text-[0.7rem] px-2 py-0.5 rounded-full bg-indigo-900/60 border border-indigo-500/40 text-indigo-300 uppercase tracking-wide">
      {label}
    </span>
  );
}

function ResearchCard({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <AnimatedSection delay={delay}>
      <div className="glass rounded-xl p-5 hover:border-cyan-500/40 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/10 group">
        {children}
      </div>
    </AnimatedSection>
  );
}

export default function Research({ lang }: { lang: Lang }) {
  const t = translations[lang].research;
  const isEn = lang === "en";

  return (
    <section id="research" className="py-24 px-6">
      <div className="max-w-3xl mx-auto">
        <AnimatedSection>
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold text-white mb-3">{t.title}</h2>
            <p className="text-slate-400">{t.sub}</p>
          </div>
        </AnimatedSection>

        <div className="flex flex-col gap-12">
          <section id="publications" aria-labelledby="publications-title" className="scroll-mt-28">
            <AnimatedSection>
              <h3 id="publications-title" className="text-2xl font-semibold text-white mb-5">{t.publications}</h3>
            </AnimatedSection>
            <div className="flex flex-col gap-4">
              {/* Papers */}
              {researchData.papers.map((p, i) => (
                <ResearchCard key={p.doi} delay={0.15 + i * 0.05}>
                  <div className="flex items-center gap-2 mb-2">
                    <Tag label={isEn ? "Journal Paper" : "学術論文"} />
                    {p.firstAuthor && <Tag label={isEn ? "First Author" : "筆頭著者"} />}
                  </div>
                  <h4
                    className="font-semibold text-white leading-snug"
                    dangerouslySetInnerHTML={{
                      __html: isEn && p.titleEn ? p.titleEn : (p.titleJa ?? p.title ?? ""),
                    }}
                  />
                  <p
                    className="text-sm text-slate-400 mt-1"
                    dangerouslySetInnerHTML={{ __html: isEn ? (p.authorsEn ?? p.authors) : p.authors }}
                  />
                  <p className="text-sm text-slate-300 mt-1">{isEn ? (p.journalEn ?? p.journal) : p.journal} ({p.year})</p>
                  <a
                    href={`https://doi.org/${p.doi}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block mt-3 text-sm text-cyan-400 hover:text-cyan-300 break-all"
                    aria-label={`${isEn ? "View publication" : "論文を見る"}: ${isEn ? (p.titleEn ?? p.title) : (p.titleJa ?? p.title)}`}
                  >
                    DOI: {p.doi}
                  </a>
                </ResearchCard>
              ))}
            </div>
          </section>

          <section id="awards" aria-labelledby="awards-title" className="scroll-mt-28">
            <AnimatedSection>
              <h3 id="awards-title" className="text-2xl font-semibold text-white mb-5">{t.awards}</h3>
            </AnimatedSection>
            <div className="flex flex-col gap-4">
              {/* Awards */}
              {researchData.awards.map((award, i) => (
                <ResearchCard key={award.meta} delay={0.05 + i * 0.05}>
                  <div className="flex items-center gap-2 mb-2">
                    <Tag label={award.type === "Scholarship" ? (isEn ? "Program Selection" : "プログラム採択") : (isEn ? "Award" : "受賞")} />
                  </div>
                  <p className="font-semibold text-white">
                    {isEn ? (award.titleEn ?? award.title) : (award.titleJa ?? award.title)}
                  </p>
                  <p className="text-sm text-slate-400 mt-1">{award.meta}</p>
                  {award.url && (
                    <a href={award.url} target="_blank" rel="noreferrer"
                      className="inline-block mt-2 text-sm text-cyan-400 hover:text-cyan-300">
                      {isEn ? "Award announcement" : "受賞レポート"}
                    </a>
                  )}
                </ResearchCard>
              ))}
            </div>
          </section>

          <section id="conferences" aria-labelledby="conferences-title" className="scroll-mt-28">
            <AnimatedSection>
              <h3 id="conferences-title" className="text-2xl font-semibold text-white mb-5">{t.conferences}</h3>
            </AnimatedSection>
            <div className="flex flex-col gap-4">
              {/* Conferences */}
              {researchData.conferences.map((c, i) => (
                <ResearchCard key={i} delay={0.25 + i * 0.05}>
                  <div className="flex items-center gap-2 mb-2">
                    <Tag label={c.type} />
                  </div>
                  <p className="font-semibold text-white leading-snug">
                    {isEn && c.titleEn ? c.titleEn : (c.titleJa ?? c.title ?? "")}
                    {c.award && <span className="award-badge">Best Presentation</span>}
                  </p>
                  <p
                    className="text-sm text-slate-400 mt-1"
                    dangerouslySetInnerHTML={{ __html: isEn ? (c.authorsEn ?? c.authors) : c.authors }}
                  />
                  <p className="text-sm text-slate-500 mt-0.5">
                    {isEn ? (c.venueEn ?? c.venue) : c.venue} · {c.date}{c.session && ` · ${c.session}`}
                  </p>
                  {c.url && (
                    <a href={c.url} target="_blank" rel="noreferrer"
                      className="inline-block mt-2 text-sm text-cyan-400 hover:text-cyan-300">
                      {isEn ? "Conference information" : "大会情報"}
                    </a>
                  )}
                </ResearchCard>
              ))}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
