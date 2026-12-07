# Verdia Studio

Mala web aplikacija za objave i shortse. Claude piše prompt, tekst preko slike, opis i hashtagove po Verdia pravilima (`rules.mjs`). Gemini radi sliku 4:5, Veo radi video 9:16.

## Pokretanje (Node 20+)

1. `cp .env.example .env` i upiši `ANTHROPIC_API_KEY` (console.anthropic.com) i `GEMINI_API_KEY` (aistudio.google.com). `.env` se ne commita.
2. `node --env-file=.env server.mjs`
3. Otvori http://localhost:5177

## Tijek
1. Usluga + format (post/short) + tema → **Napiši prompt i opis** (Claude).
2. Uredi prompt po želji → **Generiraj** (Gemini slika ili Veo video, video traje 1 do 5 min).
3. Za post: **Dodaj naslov** crta tekst bez dijakritika u istom stilu. Naslov s dijakritikama, logo i broj dodaj u Canvi ili Pomelliju.

Pravila brenda i obećanja mijenjaš u `rules.mjs`. Modele mijenjaš u `.env` (`CLAUDE_MODEL`, `GEMINI_IMAGE_MODEL`, `VEO_MODEL`). Veo se naplaćuje po sekundi videa na Gemini API računu.
