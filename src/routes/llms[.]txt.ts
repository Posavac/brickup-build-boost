import { createFileRoute } from "@tanstack/react-router";

import { publishedPosts } from "@/lib/blog";
import { landingPages } from "@/lib/landing";
import {
  absoluteUrl,
  business,
  coverageSentence,
  faq,
  seo,
  serviceAreas,
  services,
  siteUrl,
  teamSentence,
} from "@/lib/site";

// ---------------------------------------------------------------------------
// GET /llms.txt
//
// llms.txt je nastajući dogovor (llmstxt.org): kratak, čist Markdown sažetak
// stranice namijenjen jezičnim modelima. Model koji ga pročita ne mora
// pogađati činjenice iz HTML-a punog oznaka i stilova, nego dobiva gotov
// odgovor na "tko su, što rade, gdje rade i kako ih se zove".
//
// Nije službeni standard i Google ga ne koristi za rangiranje, ali košta
// jednu datoteku, a povećava šansu da AI asistent kod pitanja tipa
// "trebam električara u Zagrebu" navede baš ovu tvrtku.
// ---------------------------------------------------------------------------

const body = `# ${business.name}

> ${seo.description}

${business.name} izvodi električarske radove, solarne elektrane ključ u ruke i završne obrte za privatne
osobe i tvrtke. ${teamSentence} ${coverageSentence} Klijent ima jednu osobu za kontakt.

## Kontakt

- Telefon: ${business.phoneDisplay} (${business.phoneE164})
- Email: ${business.email}
- Web: ${siteUrl}
- Jezik poslovanja: hrvatski

## Usluge

${services
  .map(
    (service) => `### ${service.title}

${service.long}

${service.items.map((item) => `- ${item}`).join("\n")}`,
  )
  .join("\n\n")}

## Stranice usluga

${landingPages.map((page) => `- [${page.h1}](${absoluteUrl(`/${page.slug}`)}): ${page.description}`).join("\n")}

## Područja rada

${serviceAreas.map((area) => `- **${area.region}:** ${area.cities.join(", ")}`).join("\n")}
- **Ostatak Hrvatske:** po dogovoru

## Kako do ponude

Upit se šalje kroz obrazac na ${siteUrl}/#kontakt ili pozivom na ${business.phoneDisplay}.
Ponuda je besplatna i bez obveze, a odgovor stiže unutar 24 sata.

## Članci

${publishedPosts.map((post) => `- [${post.title}](${absoluteUrl(`/blog/${post.slug}`)}): ${post.description}`).join("\n")}

## Česta pitanja

${faq.map((entry) => `**${entry.q}**\n\n${entry.a}`).join("\n\n")}
`;

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(body, {
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        }),
    },
  },
});
