import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CheckCircle2, Phone } from "lucide-react";

import { getPost } from "@/lib/blog";
import { getLandingPage, landingPages, photoSrc } from "@/lib/landing";
import {
  absoluteUrl,
  business,
  googleProfiles,
  guarantees,
  seo,
  services,
  teamSentence,
  whatsappHref,
} from "@/lib/site";
import { landingPageJsonLd } from "@/lib/structured-data";
import { track } from "@/lib/track";

// Stranice usluga za Zagreb. Sadržaj je u src/lib/landing.ts; nepoznata adresa
// i dalje vraća 404 jer loader baca notFound().

export const Route = createFileRoute("/$landing")({
  loader: ({ params }) => {
    const page = getLandingPage(params.landing);
    if (!page) throw notFound();
    return { page };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { page } = loaderData;
    const url = absoluteUrl(`/${page.slug}`);
    return {
      meta: [
        { title: page.title },
        { name: "description", content: page.description },
        { property: "og:title", content: page.title },
        { property: "og:description", content: page.description },
        { property: "og:url", content: url },
        { property: "og:image", content: absoluteUrl(seo.ogImage) },
        { name: "twitter:title", content: page.title },
        { name: "twitter:description", content: page.description },
        { name: "twitter:image", content: absoluteUrl(seo.ogImage) },
        { "script:ld+json": landingPageJsonLd(page) },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: LandingPageView,
});

function LandingPageView() {
  const { page } = Route.useLoaderData();
  const pageServices = services.filter((service) => page.services.includes(service.id));
  const relatedPosts = page.posts.flatMap((slug) => getPost(slug) ?? []);
  const otherPages = landingPages.filter((other) => other.slug !== page.slug);

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
          <Link to="/" className="font-display text-xl font-extrabold tracking-tight">
            {business.name}
          </Link>
          <a
            href={`tel:${business.phoneE164}`}
            onClick={() => track("call_click", { location: `${page.slug}_header` })}
            className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground hover:brightness-95"
          >
            <Phone size={15} aria-hidden /> {business.phoneDisplay}
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-10 md:py-14">
        <nav aria-label="Putanja" className="text-sm text-muted-foreground">
          <Link to="/" className="hover:text-foreground">
            Početna
          </Link>{" "}
          / <span aria-current="page">{page.label}</span>
        </nav>

        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">
          {page.h1}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{page.lead}</p>
        <ContactButtons location={`${page.slug}_top`} />

        {pageServices.map((service) => (
          <section key={service.id} className="mt-12">
            <h2 className="font-display text-2xl font-bold tracking-tight">{service.title}</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">{service.long}</p>
            <CheckList items={service.items} />
          </section>
        ))}

        {page.photos && (
          <section className="mt-12">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              Primjeri naših radova
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5">
              {page.photos.map((photo) => (
                <li key={photo.file}>
                  <figure>
                    <img
                      src={photoSrc(photo, 900)}
                      srcSet={`${photoSrc(photo, 480)} 480w, ${photoSrc(photo, 900)} 900w`}
                      sizes="(min-width: 768px) 354px, 46vw"
                      width={900}
                      height={1200}
                      loading="lazy"
                      decoding="async"
                      alt={photo.alt}
                      className="h-auto w-full rounded-xl border border-border"
                    />
                    <figcaption className="mt-2 text-sm text-muted-foreground">
                      {photo.caption}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </section>
        )}

        {page.sections.map((section) => (
          <section key={section.h2} className="mt-12">
            <h2 className="font-display text-2xl font-bold tracking-tight">{section.h2}</h2>
            {section.paragraphs?.map((text) => (
              <p key={text} className="mt-3 leading-relaxed text-muted-foreground">
                {text}
              </p>
            ))}
            {section.items && <CheckList items={section.items} />}
          </section>
        ))}

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold tracking-tight">Na što se obvezujemo</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            {page.team ?? teamSentence} Imate jednu osobu za kontakt od ponude do predaje.
          </p>
          <p className="mt-3">
            <a
              href={googleProfiles.zagreb}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline underline-offset-4 hover:text-muted-foreground"
            >
              Pročitajte recenzije na Googleu
            </a>
          </p>
          <dl className="mt-4 grid gap-4 sm:grid-cols-3">
            {guarantees.map((g) => (
              <div key={g.title} className="rounded-xl border border-border bg-card p-5">
                <dt className="font-display font-bold">{g.title}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{g.desc}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold tracking-tight">Česta pitanja</h2>
          <dl className="mt-4 space-y-5">
            {page.faq.map((entry) => (
              <div key={entry.q}>
                <dt className="font-semibold text-foreground">{entry.q}</dt>
                <dd className="mt-1 leading-relaxed text-muted-foreground">{entry.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <aside className="mt-12 rounded-xl border border-border bg-muted/40 p-6">
          <p className="font-display text-lg font-bold tracking-tight">
            Zatražite besplatnu ponudu
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Pošaljite opis i fotografije prostora. Odgovaramo unutar 24 sata, bez obveze.
          </p>
          <ContactButtons location={`${page.slug}_bottom`} />
        </aside>

        <nav aria-label="Povezane stranice" className="mt-12 border-t border-border pt-8">
          <h2 className="font-display text-lg font-bold tracking-tight">Ostale usluge u Zagrebu</h2>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {otherPages.map((other) => (
              <li key={other.slug}>
                <Link
                  to="/$landing"
                  params={{ landing: other.slug }}
                  className="underline underline-offset-4 hover:text-muted-foreground"
                >
                  {other.label}
                </Link>
              </li>
            ))}
          </ul>
          {relatedPosts.length > 0 && (
            <>
              <h2 className="mt-6 font-display text-lg font-bold tracking-tight">Savjeti</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {relatedPosts.map((post) => (
                  <li key={post.slug}>
                    <Link
                      to="/blog/$slug"
                      params={{ slug: post.slug }}
                      className="underline underline-offset-4 hover:text-muted-foreground"
                    >
                      {post.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </nav>
      </main>
    </div>
  );
}

function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5 leading-relaxed">
          <CheckCircle2
            size={17}
            className="mt-1 shrink-0 text-brand"
            strokeWidth={2.5}
            aria-hidden
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function ContactButtons({ location }: { location: string }) {
  return (
    <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
      <a
        href="/#kontakt"
        className="rounded-md bg-brand px-5 py-2.5 text-brand-foreground hover:brightness-95"
      >
        Zatraži ponudu
      </a>
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track("whatsapp_click", { location })}
        className="rounded-md border border-border px-5 py-2.5 hover:bg-muted"
      >
        Pošalji fotografije na WhatsApp
      </a>
    </div>
  );
}
