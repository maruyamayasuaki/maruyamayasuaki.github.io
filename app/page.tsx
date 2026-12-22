"use client";
import { useEffect, useState, type ReactNode } from "react";
import { type Lang, translations, researchData, stackData } from "@/lib/i18n";
import MaterialsIllustration from "@/components/MaterialsIllustration";

function Section({ id, title, sub, children }: { id: string; title: string; sub: string; children: ReactNode }) {
  return <section id={id} className="section-band" aria-labelledby={id+"-title"}>
    <header className="section-heading"><h2 id={id+"-title"}>{title}</h2><p>{sub}</p></header>
    <div className="section-content">{children}</div>
  </section>;
}
function External({ href, children }: { href: string; children: ReactNode }) {
  return <a className="text-link" href={href} target="_blank" rel="noreferrer">{children}</a>;
}
function Tags({ items }: { items: readonly string[] }) {
  return <ul className="tags" aria-label="Technologies">{items.map(s=><li key={s}>{s}</li>)}</ul>;
}
function Rich({ html }: { html: string }) { return <span dangerouslySetInnerHTML={{ __html: html }} />; }
function Entries({ children }: { children: ReactNode }) { return <div className="entries">{children}</div>; }

function ResearchGroup({ id, title, items, unit, en }: { id:string; title:string; items:ReactNode[]; unit:string; en:boolean }) {
  const remaining = items.length - 1;
  return <div className="research-group" id={id}>
    <h3 className="subheading">{title} <span className="research-count">({items.length}{en?"":unit})</span></h3>
    {items.length>0&&<Entries>{items[0]}</Entries>}
    {remaining>0&&<details className="research-more">
      <summary><span className="show-more">{en ? `Show ${remaining} more` : `残り${remaining}${unit}を表示`}</span><span className="show-less">{en ? "Show less" : "閉じる"}</span><span className="toggle-icon" aria-hidden="true"></span></summary>
      <Entries>{items.slice(1)}</Entries>
    </details>}
  </div>;
}

export default function Home() {
  const [lang, setLang] = useState<Lang>("ja");
  const t = translations[lang], en = lang === "en";
  useEffect(()=>{document.documentElement.lang=lang},[lang]);
  const links = [
    ["#about", t.nav.about], ["#experience",t.nav.exp], ["#research",t.nav.research],
    ["#projects",t.nav.projects], ["#beyond",t.nav.beyond], ["#contact",t.nav.contact]
  ];
  return (
    <div className="portfolio" lang={lang}>
      <a className="skip-link" href="#main">{en?"Skip to content":"本文へ移動"}</a>
      <header className="site-header">
        <div className="site-header-inner">
          <a className="wordmark" href="#main">Yasuaki Maruyama<span className="wordmark-period">.</span></a>
          <nav aria-label={en?"Main navigation":"メインナビゲーション"}>
            {links.map(([href,label])=><a key={href} href={href}>{label}</a>)}
          </nav>
          <button className="language-switch" type="button" aria-label={en?"日本語に切り替える":"Switch to English"} onClick={()=>setLang(en?"ja":"en")}>{en?"JA":"EN"}</button>
        </div>
      </header>
      <main id="main" className="site-main">
        <section className="intro" aria-label={en?"Profile":"プロフィール"}>
          <div className="intro-grid">
            <div>
              <div className="identity-prefix"><span>KYOTO UNIVERSITY</span><span>GENERATIVE AI ENGINEER</span></div>
              <h1 className={en?"name name-english":"name"}>{t.hero.name}</h1>
              <p className="hero-kicker">{t.hero.kicker}</p>
            </div>
            <div className="intro-description">
              <p>{t.hero.lead}</p>
              <div className="hero-actions">
                <a className="button-primary" href="#research">{t.hero.cta}</a>
                <a className="button-secondary" href="#contact">{en?"Contact":"お問い合わせ"}</a>
              </div>
            </div>
          </div>
          <MaterialsIllustration lang={lang} />
        </section>

        <Section id="about" title={t.about.title} sub={t.about.sub}>
          <div className="entries about-entries">{t.about.cards.map((c)=><article className="entry about-entry" key={c.title}><div className="about-label">{c.label}</div><div><h3>{c.title}</h3><p>{c.body}</p></div></article>)}</div>
          <h3 className="subheading">{t.education.title}</h3>
          <ol className="timeline">{t.education.items.map(item=><li key={item.period}>
            <span className="meta">{item.period}</span><div><h4>{item.title}</h4><p>{item.detail}</p></div>
          </li>)}</ol>
        </Section>

        <Section id="experience" title={t.exp.title} sub={t.exp.sub}>
          <Entries>{t.exp.items.map((item)=><article key={item.title} className="entry">
            <h3>{item.title}</h3><p>{item.body}</p><Tags items={item.tags} />
            {item.links.length>0&&<div className="link-row">{item.links.map(l=><External key={l.url} href={l.url}>{l.label}</External>)}</div>}
          </article>)}</Entries>
        </Section>

        <Section id="research" title={t.research.title} sub={t.research.sub}>
          <ResearchGroup id="publications" title={t.research.publications} unit="本" en={en} items={researchData.papers.map(p=><article key={p.doi} className="entry">
              <div className="entry-meta"><span>{p.year}</span><span>{en?"Journal Paper":"学術論文"}</span>{p.firstAuthor&&<span className="marker">{en?"First Author":"筆頭著者"}</span>}</div>
              <h4><Rich html={(en?p.titleEn??p.title:p.titleJa??p.title)??""} /></h4>
              <p className="authors"><Rich html={en?p.authorsEn??p.authors:p.authors}/></p>
              <p className="meta">{en?p.journalEn??p.journal:p.journal}</p>
              <External href={"https://doi.org/"+p.doi}>DOI: {p.doi}</External>
            </article>)} />
          <ResearchGroup id="awards" title={t.research.awards} unit="件" en={en} items={researchData.awards.map(a=><article key={a.meta} className="entry">
              <div className="entry-meta"><span className="marker">{a.type==="Scholarship"?(en?"Program Selection":"採択"):(en?"Award":"受賞")}</span></div>
              <h4>{en?a.titleEn??a.title:a.titleJa??a.title}</h4><p className="meta">{a.meta}</p>
              {a.url&&<External href={a.url}>{en?"Award announcement":"受賞レポート"}</External>}
            </article>)} />
          <ResearchGroup id="conferences" title={t.research.conferences} unit="回" en={en} items={researchData.conferences.map((c,i)=><article key={i} className="entry">
              <div className="entry-meta"><span>{c.type}</span><span>{c.date}</span>{c.award&&<span className="marker">Best Presentation</span>}</div>
              <h4>{(en?c.titleEn??c.title:c.titleJa??c.title)??""}</h4>
              <p className="authors"><Rich html={en?c.authorsEn??c.authors:c.authors}/></p>
              <p className="meta">{en?c.venueEn??c.venue:c.venue}{c.session&&" · "+c.session}</p>
              {c.url&&<External href={c.url}>{en?"Conference information":"大会情報"}</External>}
            </article>)} />
        </Section>

        <Section id="projects" title={t.projects.title} sub={t.projects.sub}>
          <div className="project-grid">{t.projects.items.map(item=><article className="entry" key={item.title}>
            <h3>{item.title}</h3><p>{item.body}</p><Tags items={item.tags}/>
            {item.link&&<External href={item.link.url}>{item.link.label}</External>}
          </article>)}</div>
        </Section>

        <Section id="stack" title={t.stack.title} sub={t.stack.sub}>
          <dl className="stack-list">{stackData.map(g=><div key={g.category}><dt>{g.category}</dt><dd>{g.items.join(" · ")}</dd></div>)}</dl>
        </Section>

        <Section id="beyond" title={t.beyond.title} sub={t.beyond.sub}>
          <Entries>{t.beyond.items.map(item=><article className="entry" key={item.title}><h3>{item.title}</h3><p>{item.body}</p>
            {item.link&&<External href={item.link.url}>{item.link.label}</External>}
          </article>)}</Entries>
        </Section>

        <Section id="contact" title={t.contact.title} sub={t.contact.sub}>
          <div className="contact-list">{[
            {label:"GitHub",url:"https://github.com/maruyamayasuaki"},
            {label:"LinkedIn",url:"https://www.linkedin.com/in/yasuaki-maruyama-b0659235b/"},
            {label:"Wantedly",url:"https://www.wantedly.com/id/yasuaki_maruyama_d"},
            {label:"Qiita",url:"https://qiita.com/yasu_qita"},
            {label:"Email",url:"mailto:yasuuuuu0898@gmail.com"}
          ].map(l=><a key={l.label} href={l.url} target={l.label==="Email"?undefined:"_blank"} rel="noreferrer">{l.label}<span aria-hidden="true">↗</span></a>)}</div>
        </Section>
      </main>
      <footer className="site-footer"><div>© 2026 Yasuaki Maruyama</div><a href="#main">{en?"Back to top":"ページ上部へ"}</a></footer>
    </div>
  );
}
