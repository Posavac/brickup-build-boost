// ---------------------------------------------------------------------------
// Stranice usluga (/elektricar-zagreb, /soboslikar-zagreb, /solarne-elektrane ...)
//
// Većina pokriva Zagreb. Stranica s `area: "hrvatska"` vrijedi za cijelu zemlju.
//
// Početna stranica pokriva sve usluge i cijelu Hrvatsku, pa je preopćenita da bi
// se probila za pojedinačnu pretragu poput "električar Zagreb". Zato svaka
// usluga koju ljudi u Zagrebu stvarno traže ima svoju stranicu.
//
// Pravila:
//   - Jedna stranica = jedna usluga. NE raditi kopije iste stranice po
//     kvartovima ili gradovima (/elektricar-sesvete, /elektricar-samobor):
//     Google to tretira kao "doorway" stranice i kažnjava ih.
//   - Uvodni odlomak (`lead`) odmah odgovara tko, što i gdje, jer njega AI
//     asistenti i Google najčešće citiraju.
//   - Pišemo samo ono što stoji u site.ts. Cijene, rokovi i jamstva moraju se
//     poklapati s `faq`, `guarantees` i `flooringPackage`.
//
// Nova stranica automatski ulazi u sitemap.xml, llms.txt i podnožje početne.
// ---------------------------------------------------------------------------

import { business, flooringPackage } from "./site";

export type LandingSection = {
  h2: string;
  paragraphs?: string[];
  items?: string[];
};

export type LandingPhoto = {
  /** Datoteka u public/images/radovi/, bez "-480.webp" / "-900.webp" (omjer 3:4). */
  file: string;
  alt: string;
  caption: string;
};

export type LandingPage = {
  slug: string;
  /** Kratki naziv za poveznice, npr. "Električar Zagreb". */
  label: string;
  /** Naslov u pretraživanju, do ~60 znakova. */
  title: string;
  /** Opis u pretraživanju, 140-160 znakova. */
  description: string;
  h1: string;
  lead: string;
  /** Područje u strukturiranim podacima. Bez vrijednosti: Zagreb i okolica. */
  area?: "hrvatska";
  /** schema.org serviceType. */
  serviceType: string;
  /** Id-evi usluga iz site.ts čiji se popis radova prikazuje na stranici. */
  services: string[];
  sections: LandingSection[];
  faq: Array<{ q: string; a: string }>;
  /** Slugovi povezanih članaka iz blog.ts. */
  posts: string[];
  /**
   * Fotografije stvarnih Verdijinih radova. Bez lica, adresa i serijskih
   * brojeva; mjesto pišemo samo ako znamo gdje je posao izveden.
   */
  photos?: LandingPhoto[];
  /** Tko izvodi radove, ako se razlikuje od `teamSentence` u site.ts. */
  team?: string;
  /** YYYY-MM-DD, promijeni kad bitno izmijeniš tekst. */
  updated: string;
};

const packagePrice = `${flooringPackage.priceFrom} stambene površine, ${flooringPackage.priceNote}`;

/** Putanja fotografije radova u jednoj od dvije spremljene širine. */
export const photoSrc = (photo: LandingPhoto, width: 480 | 900) =>
  `/images/radovi/${photo.file}-${width}.webp`;

export const landingPages: LandingPage[] = [
  {
    slug: "elektricar-zagreb",
    label: "Električar Zagreb",
    title: "Električar Zagreb: instalacije i popravci | Verdia",
    description:
      "Električar za Zagreb i okolicu: nove elektroinstalacije, zamjena osigurača i ormarića, rasvjeta i kvarovi. Besplatna ponuda, odgovor u 24 sata.",
    h1: "Električar u Zagrebu",
    lead: `Verdia izvodi električarske radove u Zagrebu i okolici: nove elektroinstalacije, zamjenu starih instalacija i razvodnih ormarića, ugradnju utičnica, prekidača i rasvjete te otklanjanje kvarova. Radove izvodi tim električara i tehničara elektrotehnike. Ponuda je besplatna, na upit odgovaramo unutar 24 sata, a na radove dajemo 2 godine jamstva. Telefon: ${business.phoneDisplay}.`,
    serviceType: "Električarski radovi",
    services: ["elektroinstalacije"],
    sections: [
      {
        h2: "Zamjena elektroinstalacije u stanu",
        paragraphs: [
          "U starijim zagrebačkim stanovima instalacija često nije predviđena za današnji broj uređaja. Ako osigurači ispadaju, utičnice se griju ili nemaju uzemljenje, prvo pregledamo razvodni ormarić i strujne krugove, a onda predlažemo opseg radova: od zamjene ormarića do potpuno nove instalacije.",
          "Kod kompletne zamjene zidovi se najčešće otvaraju. Zato se isplati u istom terminu dogovoriti i gletanje i bojanje, koje također radimo.",
        ],
      },
      {
        h2: "Kako se određuje cijena električara",
        paragraphs: [
          "Cijena ovisi o vrsti zahvata, broju priključnih mjesta i stanju postojeće instalacije. Pošaljite opis i fotografiju ormarića ili mjesta kvara na WhatsApp i dobit ćete konkretan iznos prije početka radova. Dogovorena cijena se naknadno ne mijenja.",
          "Ako imate više sitnih stvari, na primjer dvije utičnice, luster i prekidač, riješit ćemo ih u jednom dolasku da ne plaćate izlazak više puta.",
        ],
      },
    ],
    faq: [
      {
        q: "Tko izvodi električarske radove?",
        a: "Verdijin tim električara i tehničara elektrotehnike. Imate jednu osobu za kontakt od ponude do predaje radova.",
      },
      {
        q: "Koliko brzo električar može doći u Zagrebu?",
        a: `Na upite odgovaramo unutar 24 sata i tada dogovaramo termin dolaska. Ako vam se žuri, nazovite izravno na ${business.phoneDisplay}.`,
      },
      {
        q: "Dolazite li i zbog jedne utičnice ili lustera?",
        a: "Da. Radimo i sitne zahvate i kompletne instalacije. Više sitnih poslova rješavamo u istom dolasku.",
      },
      {
        q: "Izrađujete li elektrotehnički projekt?",
        a: "Da. Uz izvedbu izrađujemo i elektrotehničke projekte za sve vrste elektroinstalacija.",
      },
      {
        q: "Radite li u Sesvetama, Velikoj Gorici, Samoboru i Zaprešiću?",
        a: "Da. Osim Zagreba pokrivamo Sesvete, Veliku Goricu, Samobor, Zaprešić, Dugo Selo i okolna mjesta.",
      },
    ],
    posts: ["kada-obnoviti-elektroinstalaciju-u-stanu"],
    photos: [
      {
        file: "razvodni-ormaric-prije",
        alt: "Prazan ugradni razvodni ormarić u zidu s nespojenim kablovima",
        caption: "Prije: prazan ormarić i nespojeni kablovi",
      },
      {
        file: "razvodni-ormaric-poslije",
        alt: "Isti razvodni ormarić s ugrađenim osiguračima i zaštitnim sklopkama",
        caption: "Poslije: osigurači ugrađeni i spojeni",
      },
      {
        file: "osiguraci-prije",
        alt: "Otvoren ormarić s osiguračima i odspojenim vodičima koji vise",
        caption: "Prije: odspojeni vodiči",
      },
      {
        file: "osiguraci-poslije",
        alt: "Isti ormarić s tri reda osigurača i spojenim vodičima",
        caption: "Poslije: vodiči spojeni i posloženi",
      },
      {
        file: "vanjski-razvodni-ormar",
        alt: "Otvoren samostojeći razvodni ormar s prekidačima i sabirnicama uz vanjski zid",
        caption: "Vanjski razvodni ormar",
      },
      {
        file: "upravljacki-ormar",
        alt: "Upravljački ormar s osiguračima, relejima i označenim stezaljkama",
        caption: "Upravljački ormar s označenim vodičima",
      },
    ],
    team: "Električarske radove u Zagrebu izvodi naš tim električara i tehničara elektrotehnike.",
    updated: "2026-12-25",
  },
  {
    slug: "solarne-elektrane",
    label: "Solarne elektrane",
    title: "Solarne elektrane ključ u ruke, cijela Hrvatska | Verdia",
    description:
      "Solarne elektrane ključ u ruke: projekt, ugradnja panela i invertera, spajanje i puštanje u pogon. Zagreb, Slavonija i cijela Hrvatska. Besplatna ponuda.",
    h1: "Solarne elektrane ključ u ruke",
    lead: `Verdia projektira i ugrađuje solarne elektrane u Zagrebu, Slavoniji i po dogovoru u cijeloj Hrvatskoj. Posao vodimo od projekta do puštanja u pogon: projekt izrađuju naši inženjeri, a ugradnju i spajanje naši električari. Ponuda je besplatna, a na upit odgovaramo unutar 24 sata. Telefon: ${business.phoneDisplay}.`,
    area: "hrvatska",
    serviceType: "Projektiranje i ugradnja solarnih elektrana",
    services: ["solarne-elektrane"],
    photos: [
      {
        file: "solarni-inverter-ormaric",
        alt: "Huawei inverter i zatvoren razvodni ormarić na fasadi kuće",
        caption: "Inverter i razvodni ormarić na fasadi",
      },
      {
        file: "solarna-elektrana-ormar",
        alt: "Otvoren razvodni ormar ispod solarnih panela postavljenih na tlu",
        caption: "Razvodni ormar uz solarnu elektranu na tlu",
      },
      {
        file: "solarni-inverter-growatt",
        alt: "Growatt inverter ispod limene nadstrešnice, s kablovima u kanalu",
        caption: "Veći inverter pod nadstrešnicom",
      },
      {
        file: "solarni-inverter-potkrovlje",
        alt: "Huawei inverter i otvoren ormarić sa zaštitom u potkrovlju",
        caption: "Inverter i zaštita u potkrovlju, tijekom ugradnje",
      },
    ],
    sections: [
      {
        h2: "Kako ide posao, od upita do struje s krova",
        items: [
          "Pošaljete lokaciju, fotografiju krova i razvodnog ormarića te zadnji račun za struju",
          "Pregledamo krov i instalaciju i predložimo snagu elektrane prema vašoj potrošnji",
          "Dobijete ponudu po stavkama, prije nego što se na išta obvežete",
          "Naši inženjeri izrađuju projekt",
          "Zahtjev za priključenje rješava se s HEP ODS-om, koji odobrava spajanje na mrežu",
          "Ugrađujemo panele, inverter i zaštitu te elektranu ispitamo i pustimo u pogon",
        ],
      },
      {
        h2: "O čemu ovisi cijena solarne elektrane",
        paragraphs: [
          "Najviše o snazi elektrane, vrsti i nagibu krova, odabranim panelima i inverteru te stanju postojeće instalacije. Stariji razvodni ormarić ponekad treba zamijeniti prije spajanja, a to radimo mi, pa ne trebate drugog električara.",
          "Zato ne objavljujemo paušalnu cijenu. Uz račun za struju i fotografiju krova dobivate konkretan iznos po stavkama.",
        ],
      },
      {
        h2: "Koliku elektranu odabrati",
        paragraphs: [
          "Stari obračun viška struje zadržala su kućanstva koja su zahtjev za priključenje predala do 31. prosinca 2025. Za nove elektrane vrijede druga pravila, pa se više isplati struja koju potrošite dok se proizvodi. Zato snagu biramo prema stvarnoj potrošnji, a ne prema tome koliko panela stane na krov.",
        ],
      },
    ],
    faq: [
      {
        q: "Što znači ključ u ruke?",
        a: "Da cijeli posao vodimo mi: pregled, projekt, ugradnju, spajanje i puštanje u pogon. Imate jedan dogovor i jednu osobu za kontakt.",
      },
      {
        q: "Tko izrađuje projekt solarne elektrane?",
        a: "Naši inženjeri. Projekt i izvedba su u istom timu, pa se ono što je nacrtano poklapa s onim što se ugrađuje.",
      },
      {
        q: "U kojim dijelovima Hrvatske ugrađujete solare?",
        a: "Najčešće u Zagrebu s okolicom i u Slavoniji, a po dogovoru u cijeloj Hrvatskoj. Javite nam lokaciju i odmah ćemo reći možemo li doći.",
      },
      {
        q: "Smije li se solarna elektrana spojiti bez odobrenja HEP-a?",
        a: "Ne. Spajanje na mrežu mora odobriti HEP ODS. U nekim mjestima mreža ima ograničen kapacitet, pa to treba provjeriti prije kupnje opreme.",
      },
      {
        q: "Postoje li poticaji za solarne elektrane?",
        a: "Fond za zaštitu okoliša i energetsku učinkovitost povremeno objavljuje javne pozive za solare na obiteljskim kućama. Uvjeti i rokovi se mijenjaju, pa prije odluke provjerite važeći poziv na fzoeu.hr.",
      },
      {
        q: "Kakvo je jamstvo?",
        a: "Na naše radove dajemo 2 godine jamstva. Za panele i inverter vrijedi jamstvo proizvođača, a rokovi ovise o odabranoj opremi.",
      },
    ],
    posts: [],
    team: "Projekt izrađuju naši inženjeri, a elektranu ugrađuju i spajaju naši električari i tehničari elektrotehnike.",
    updated: "2026-12-25",
  },
  {
    slug: "soboslikar-zagreb",
    label: "Soboslikar i gletanje Zagreb",
    title: "Soboslikar Zagreb: bojanje i gletanje stana | Verdia",
    description:
      "Soboslikarski radovi u Zagrebu: gletanje, bojanje stanova i ureda, popravak pukotina i dekorativni premazi. Fiksna cijena i besplatna ponuda u 24 sata.",
    h1: "Soboslikar i gletanje zidova u Zagrebu",
    lead: `Verdia u Zagrebu i okolici izvodi soboslikarske radove i gletanje: popravak pukotina, gletanje zidova i stropova, brušenje i bojanje stanova, kuća i poslovnih prostora. Prostor zaštitimo prije početka i očistimo na kraju. Ponuda je besplatna, cijena fiksna, a jamstvo na radove 2 godine. Telefon: ${business.phoneDisplay}.`,
    serviceType: "Soboslikarski radovi",
    services: ["gletanje", "soboslikarstvo"],
    sections: [
      {
        h2: "Cijena soboslikarskih radova",
        paragraphs: [
          `Cijena ovisi o kvadraturi, stanju zidova i količini pripreme. Kao orijentacija, paket koji uključuje gletanje, bojanje i postavu laminata ili vinila kreće od ${packagePrice}. Za stan od 60 m² to je okvirno 1.300 €.`,
          "Točan iznos po stavkama dobivate nakon pregleda ili fotografija prostora i nakon toga se ne mijenja.",
        ],
      },
      {
        h2: "Treba li zid gletati prije bojanja?",
        paragraphs: [
          "Gletanje treba kad su zidovi neravni, ispucali, zakrpani nakon električarskih radova ili kad se skida tapeta. Ako je podloga čvrsta i glatka, dovoljno je popraviti manja oštećenja i bojati. To procjenjujemo prije ponude, da ne plaćate posao koji vam ne treba.",
        ],
      },
      {
        h2: "Kako teku radovi",
        items: [
          "Zaštita poda, namještaja i stolarije",
          "Popravak pukotina i rupa, bandažiranje spojeva gips-kartona",
          "Gletanje i brušenje do glatke podloge",
          "Bojanje zidova i stropova u boji po vašem izboru",
          "Čišćenje i predaja prostora",
        ],
      },
    ],
    faq: [
      {
        q: "Koliko traje bojanje i gletanje stana?",
        a: `Trajanje ovisi o kvadraturi i stanju zidova jer se slojevi moraju osušiti. Paket gletanja, bojanja i novog poda za stan do 60 m² obično traje ${flooringPackage.duration}.`,
      },
      {
        q: "Moram li isprazniti stan prije bojanja?",
        a: "Ne nužno. Namještaj i pod zaštitimo prije početka. Ako uz bojanje mijenjate i pod, prostor je potrebno isprazniti, pa se ta dva posla isplati dogovoriti zajedno.",
      },
      {
        q: "Tko nabavlja boju i materijal?",
        a: "Po dogovoru. Materijal možemo nabaviti mi i uračunati ga u ponudu ili radimo s onim što ste sami odabrali.",
      },
      {
        q: "Bojite li i urede i lokale?",
        a: "Da. Radimo stanove, kuće, urede, lokale i druge poslovne prostore u Zagrebu i okolici.",
      },
    ],
    posts: [],
    updated: "2026-12-23",
  },
  {
    slug: "postavljanje-laminata-zagreb",
    label: "Postavljanje laminata i vinila Zagreb",
    title: "Postavljanje laminata i vinila Zagreb | Verdia",
    description:
      "Postavljanje laminata i vinila u Zagrebu: izravnavanje podloge, klasična i dijagonalna postava, riblja kost i letvice. Besplatna ponuda u 24 sata.",
    h1: "Postavljanje laminata i vinila u Zagrebu",
    lead: `Verdia postavlja laminat i vinil u stanovima, kućama i poslovnim prostorima u Zagrebu i okolici. Posao uključuje izravnavanje podloge, postavu u uzorku po izboru i ugradnju letvica. Ponuda je besplatna, odgovor stiže unutar 24 sata, a jamstvo na radove je 2 godine. Telefon: ${business.phoneDisplay}.`,
    serviceType: "Postavljanje laminata i vinila",
    services: ["podovi"],
    sections: [
      {
        h2: "Cijena postavljanja laminata i vinila",
        paragraphs: [
          "Na cijenu utječu kvadratura, stanje podloge, uzorak postave i dužina letvica. Dijagonalna postava i riblja kost traže više rezanja i više materijala od klasične.",
          `Ako uz pod radite i zidove, paket gletanja, bojanja i postave poda kreće od ${packagePrice}. Za sam pod javite kvadraturu i pošaljite fotografiju postojeće podloge pa ćemo dati točan iznos.`,
        ],
      },
      {
        h2: "Priprema podloge",
        paragraphs: [
          "Podloga mora biti ravna, suha i čista. Neravnine izravnavamo prije postave jer se inače pod s vremenom pomiče i škripi na spojevima. Uz zidove ostavljamo dilatacijski razmak koji na kraju pokrivaju letvice.",
        ],
      },
      {
        h2: "Laminat ili vinil?",
        paragraphs: [
          "Vinil bolje podnosi vlagu, pa je sigurniji izbor za kuhinju i hodnik. Laminat je tvrđi i često povoljniji, dobar za dnevni boravak i spavaće sobe. Ako niste sigurni, pomoći ćemo vam odabrati prema prostoru.",
        ],
      },
    ],
    faq: [
      {
        q: "Postavljate li riblju kost?",
        a: "Da. Laminat i vinil postavljamo klasično, dijagonalno i u uzorku riblja kost.",
      },
      {
        q: "Može li novi pod ići preko starih pločica?",
        a: "Često može, ako su pločice čvrste i podloga ravna. Fuge i neravnine se prije toga izravnavaju. Preporučujemo pregled prostora prije dogovora.",
      },
      {
        q: "Radite li pod i bojanje u istom terminu?",
        a: `Da. Gletanje, bojanje i postavu poda radimo zajedno. Za stan do 60 m² to obično traje ${flooringPackage.duration}.`,
      },
    ],
    posts: ["laminat-ili-vinil-sto-odabrati"],
    updated: "2026-12-23",
  },
  {
    slug: "kucni-majstor-zagreb",
    label: "Kućni majstor Zagreb",
    title: "Kućni majstor Zagreb: popravci i montaža | Verdia",
    description:
      "Kućni majstor za Zagreb i okolicu: montaža namještaja, police, karniše, brave, vrata i sitni popravci u jednom dolasku. Besplatna ponuda u 24 sata.",
    h1: "Kućni majstor u Zagrebu",
    lead: `Verdia u Zagrebu i okolici rješava sitne kućne popravke i montaže: sastavljanje namještaja, police, karniše, zamjenu brava i kvaka te popravke vrata, prozora i roleta. Više sitnih poslova obavljamo u jednom dolasku. Odgovor i besplatna ponuda stižu unutar 24 sata. Telefon: ${business.phoneDisplay}.`,
    serviceType: "Usluge kućnog majstora",
    services: ["kucni-majstor"],
    sections: [
      {
        h2: "Montaža namještaja u Zagrebu",
        paragraphs: [
          "Sastavljamo ormare, police i drugi namještaj te ga po potrebi učvršćujemo na zid. Pošaljite naziv ili fotografiju namještaja i broj komada, pa ćemo unaprijed reći cijenu.",
        ],
      },
      {
        h2: "Kako uštedjeti na sitnim popravcima",
        paragraphs: [
          "Napravite popis svega što čeka: kvaka koja zapinje, polica, karniša, utičnica koja ne radi. Kad sve riješimo u istom dolasku, izlazak na teren plaćate jednom. Kako u timu imamo i električara, za zamjenu utičnice ili lustera ne trebate zvati drugog majstora.",
        ],
      },
    ],
    faq: [
      {
        q: "Dolazite li zbog samo jednog sitnog posla?",
        a: "Da. Jedna polica ili brava jednako je dobrodošla kao i veći posao, ali se više stvari u istom dolasku isplati više.",
      },
      {
        q: "Što trebam poslati za ponudu?",
        a: "Kratak popis poslova, lokaciju i po mogućnosti fotografije na WhatsApp. Iznos dobivate prije početka radova.",
      },
      {
        q: "Koje dijelove Zagreba pokrivate?",
        a: "Cijeli Zagreb te Sesvete, Veliku Goricu, Samobor, Zaprešić, Dugo Selo i okolna mjesta.",
      },
    ],
    posts: [],
    updated: "2026-12-23",
  },
  {
    slug: "adaptacija-stana-zagreb",
    label: "Adaptacija stana Zagreb",
    title: "Adaptacija stana Zagreb: struja, zidovi, podovi | Verdia",
    description:
      "Adaptacija stana u Zagrebu s jednim dogovorom: elektroinstalacije, gletanje, bojanje i novi podovi. Ponuda po stavkama, fiksna cijena, odgovor u 24 sata.",
    h1: "Adaptacija stana u Zagrebu",
    lead: `Verdia kod adaptacije stana u Zagrebu i okolici preuzima elektroinstalacije, gletanje, bojanje, postavu laminata ili vinila i završne sitne radove. Imate jedan dogovor i jednu osobu za kontakt umjesto nekoliko obrtnika. Ponuda je po stavkama, cijena fiksna, a jamstvo 2 godine. Telefon: ${business.phoneDisplay}.`,
    serviceType: "Adaptacija stana",
    services: [],
    sections: [
      {
        h2: "Što radimo kod adaptacije",
        items: [
          "Nova ili djelomično obnovljena elektroinstalacija i razvodni ormarić",
          "Priprema priključaka za kuhinju, klima-uređaj, bojler i perilicu",
          "Popravak i gletanje zidova i stropova",
          "Bojanje i dekorativni premazi",
          "Izravnavanje podloge i postava laminata ili vinila",
          "Rasvjeta, letvice, montaža namještaja i sitni završni radovi",
        ],
      },
      {
        h2: "Pravilan redoslijed radova",
        paragraphs: [
          "Prvo ide struja jer se zidovi otvaraju, zatim gletanje i brušenje, pa bojanje, a pod i letvice na kraju. Kad se redoslijed pomiješa, isti se zid popravlja dva puta. Budući da sve te faze vodimo mi, termine ne morate usklađivati sami.",
        ],
      },
      {
        h2: "Koliko košta adaptacija stana",
        paragraphs: [
          `Ovisi o tome mijenja li se instalacija, u kakvom su stanju zidovi i koji pod birate. Za osvježenje stana bez električarskih radova, paket gletanja, bojanja i novog poda kreće od ${packagePrice}. Za stan od 60 m² to je okvirno 1.300 €.`,
          "Elektroinstalacije se računaju zasebno, nakon pregleda. U ponudi vidite svaku stavku prije nego što išta počne.",
        ],
      },
    ],
    faq: [
      {
        q: "Radite li adaptaciju kupaonice i vodoinstalacije?",
        a: "Vodoinstalaterski i keramičarski radovi nisu na popisu naših usluga. Preuzimamo struju, zidove, bojanje, podove i sitne radove. Javite nam opseg pa ćemo jasno reći što možemo preuzeti.",
      },
      {
        q: "Mogu li živjeti u stanu tijekom radova?",
        a: "Kod bojanja soba po soba često može. Kod zamjene instalacije i podova u cijelom stanu praktičnije je da je prostor prazan. To dogovaramo prije početka.",
      },
      {
        q: "Koliko traje adaptacija stana?",
        a: `Gletanje, bojanje i novi pod u stanu do 60 m² obično traju ${flooringPackage.duration}. Ako se mijenja i elektroinstalacija, rok dobivate uz ponudu nakon pregleda.`,
      },
    ],
    posts: ["kada-obnoviti-elektroinstalaciju-u-stanu", "laminat-ili-vinil-sto-odabrati"],
    updated: "2026-12-23",
  },
];

export const getLandingPage = (slug: string) => landingPages.find((page) => page.slug === slug);

/** Stranica koja pokriva zadanu uslugu iz site.ts. */
export const landingForService = (serviceId: string) =>
  landingPages.find((page) => page.services.includes(serviceId));
