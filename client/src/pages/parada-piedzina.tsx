import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  Check,
  FileCheck2,
  HandCoins,
  KeyRound,
  LandPlot,
  Mail,
  Phone,
  Receipt,
  X,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { apiRequest } from "@/lib/queryClient";
import { reportConversion, CONVERSIONS } from "@/lib/analytics";
import { CONTACT_INFO } from "@/lib/contact-info";

import logoPath from "@assets/logo_top_1750876993008.png";
import kruminsLogoPath from "@assets/krumins_horizontal_1751898609665.png";
import teamImagePath from "@assets/zab_krumins_team_2.jpg";

/*
 * Parāda piedziņa brīdinājuma kārtībā (saistību piespiedu izpilde brīdinājuma kārtībā).
 *
 * A standalone landing page for creditors — people and companies who are owed
 * money. The rest of the site speaks to debtors (insolvency), so this page has
 * its own header, footer, WhatsApp message and lead form, and never hands
 * visitors off to the insolvency flow.
 */

const PAGE_PATH = "/parada-piedzina";
const PAGE_TITLE = "Parāda piedziņa brīdinājuma kārtībā — 150 € + PVN | Bez Parāda.lv";
const PAGE_DESCRIPTION =
  "Atgūstiet parādu līdz 15 000 EUR vienkāršotā tiesas procedūrā — bez tiesas sēdēm un pierādījumu vērtēšanas. Fiksēta advokāta atlīdzība 150 EUR + PVN.";

const PHONE_HREF = `tel:${CONTACT_INFO.phone.replace(/\s/g, "")}`;
const WHATSAPP_HREF = `https://wa.me/37129025555?text=${encodeURIComponent(
  "Sveiki! Vēlos atgūt parādu un uzzināt, vai to var izdarīt brīdinājuma kārtībā.",
)}`;
const LEAD_SUBJECT = "Parāda piedziņa brīdinājuma kārtībā";

const MAX_DEBT = 15000;

// Valsts nodeva by debt amount: brīdinājuma kārtībā vs prasības tiesvedībā.
const FEES: { max: number; fee: number; claim: string }[] = [
  { max: 300, fee: 5, claim: "80" },
  { max: 700, fee: 15, claim: "80" },
  { max: 1200, fee: 25, claim: "80–150" },
  { max: 1800, fee: 35, claim: "150–200" },
  { max: 2500, fee: 45, claim: "200–250" },
  { max: 3300, fee: 65, claim: "250–300" },
  { max: 4200, fee: 80, claim: "300" },
  { max: 5200, fee: 100, claim: "300–400" },
  { max: 6300, fee: 120, claim: "400" },
  { max: 7500, fee: 140, claim: "400" },
  { max: 8800, fee: 165, claim: "500" },
  { max: 10200, fee: 195, claim: "500–550" },
  { max: 11700, fee: 220, claim: "550" },
  { max: 13300, fee: 255, claim: "550" },
  { max: 15000, fee: 300, claim: "550" },
];

const USE_CASES = [
  {
    icon: HandCoins,
    title: "Neatmaksāts aizdevums",
    text: "Ir aizdevuma līgums, bet aizņēmējs naudu neatdod.",
  },
  {
    icon: Receipt,
    title: "Neapmaksāts rēķins",
    text: "Klients nav samaksājis par precēm vai sniegtajiem pakalpojumiem.",
  },
  {
    icon: KeyRound,
    title: "Īres vai nomas maksa",
    text: "Īrnieks vai nomnieks nemaksā līgumā noteikto maksu.",
  },
  {
    icon: LandPlot,
    title: "Zemes lietošanas maksa",
    text: "Ēkas īpašnieks nemaksā par Jums piederošās zemes lietošanu.",
  },
];

const STEPS = [
  {
    title: "Izvērtējam un iesniedzam",
    text: "Pārbaudām dokumentus, sagatavojam pieteikumu un iesniedzam to tiesā tiešsaistē.",
  },
  {
    title: "Tiesa brīdina parādnieku",
    text: "Brīdinājums nonāk parādnieka oficiālajā e-adresē vai tiek nosūtīts ierakstītā vēstulē.",
  },
  {
    title: "30 dienas atbildei",
    text: "Parādnieks var samaksāt vai iesniegt iebildumus. Tiesas sēde netiek rīkota.",
  },
  {
    title: "Lēmums un piedziņa",
    text: "Ja iebildumu nav, tiesas lēmums uzreiz kļūst par izpildu dokumentu. To nododam tiesu izpildītājam.",
  },
];

const COMPARISON = [
  {
    label: "Advokāta atlīdzība",
    ours: "150 € + PVN, fiksēta",
    theirs: "~1 000–2 500 € + PVN vienkāršā lietā",
  },
  {
    label: "Valsts nodeva",
    ours: "5–300 €",
    theirs: "80–550 €",
  },
  {
    label: "Pierādījumi",
    ours: "Nav jāpievieno",
    theirs: "Līgumi, rēķini, maksājumi, sarakste u.c.",
  },
  {
    label: "Tiesas sēdes",
    ours: "Nav — process rakstveidā",
    theirs: "Gatavošanās un dalība vienā vai vairākās sēdēs",
  },
  {
    label: "Ilgums",
    ours: "30 dienas parādniekam, tad tiesas lēmums",
    theirs: "Mēneši, dažkārt pat gadi",
  },
];

const FEE_INCLUDES = [
  "Parāda piedziņas iespēju un dokumentu izvērtēšana",
  "Pieteikuma sagatavošana un iesniegšana tiesā",
  "Pēc tiesas lēmuma — dokumenti un izpildu dokumenta iesniegšana zvērinātam tiesu izpildītājam",
];

const EXCLUSIONS = [
  "Parāds pārsniedz 15 000 EUR",
  "Parāds jāpiedzen no vairākiem parādniekiem solidāri",
  "Arī Jums pret parādnieku ir neizpildītas līgumsaistības",
  "Parādniekam nav deklarētās dzīvesvietas",
  "Parādnieka dzīvesvieta vai juridiskā adrese nav Latvijā",
  "Līgumsods pārsniedz 10 % no pamatparāda",
  "Procenti pārsniedz pamatparādu",
];

const SERVICE_INCLUDES = [
  "Parāda un to pamatojošo dokumentu juridisks izvērtējums",
  "Pieteikuma sagatavošana un iesniegšana tiesā",
  "Procesa uzraudzība un regulāra informācija Jums",
  "Tiesas lēmuma saņemšana un nākamo soļu izvērtējums",
  "Palīdzība, vēršoties pie zvērināta tiesu izpildītāja",
];

const FAQ = [
  {
    q: "Kas notiek, ja parādnieks iebilst?",
    a: "Ja parādnieks 30 dienu laikā iesniedz iebildumus, tiesa izbeidz brīdinājuma kārtības procesu. Tiesības uz parādu Jūs nezaudējat — piedziņu var turpināt prasības tiesvedībā. Izvērtēsim nākamos soļus un, ja vēlaties, pārstāvēsim Jūs tiesā. Šī darba izmaksas nosakām atsevišķi, atkarībā no lietas sarežģītības.",
  },
  {
    q: "Vai var atgūt arī senāk radušos parādu?",
    a: "Jā, ja ir izpildīti likumā noteiktie priekšnoteikumi un prasījumam nav iestājies noilgums. Vispārējais noilguma termiņš ir 10 gadi, bet prasījumiem no komercdarījumiem — 3 gadi, ja likums nenosaka citu termiņu.",
  },
  {
    q: "Kādi dokumenti der kā parāda pamatojums?",
    a: "Jebkurš privāts vai publisks dokuments, kurā parādnieks apņēmies noteiktā termiņā samaksāt noteiktu naudas summu — piemēram, aizdevuma, nomas, īres vai pirkuma līgums.",
  },
  {
    q: "Vai man būs jāierodas tiesā?",
    a: "Nē. Process notiek rakstveidā: tiesa nerīko sēdes un nevērtē strīdu pēc būtības. Visus dokumentus sagatavojam un iesniedzam mēs.",
  },
  {
    q: "Kas notiek pēc tiesas lēmuma?",
    a: "Lēmums stājas spēkā nekavējoties un ir izpildu dokuments. Mēs sagatavojam nepieciešamos dokumentus un iesniedzam to zvērinātam tiesu izpildītājam, lai sāktu piespiedu piedziņu.",
  },
  {
    q: "Kas ir zemes likumiskās lietošanas maksa?",
    a: "Ja uz Jūsu zemes atrodas citai personai piederoša ēka vai būve, tās īpašniekam ir likumā noteikts pienākums maksāt par zemes lietošanu — 4 % gadā no zemes kadastrālās vērtības, bet ne mazāk kā 50 EUR gadā. Parasti maksā reizi ceturksnī uz priekšu, ja nav citas vienošanās. Nesamaksāto maksu var piedzīt šajā pašā vienkāršotajā kārtībā.",
  },
];

// ——— Shared styles ———

const container = "mx-auto w-full max-w-6xl px-5 sm:px-8";
const eyebrow = "text-[13px] font-semibold uppercase tracking-[0.08em] text-[#2f6b45]";
const h2 = "text-[30px] sm:text-[38px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#0d1f16]";
const lead = "text-[17px] sm:text-lg leading-relaxed text-[#4a5a50]";
const btnPrimary =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#94f27f] px-6 text-[15px] font-semibold text-[#013720] transition-colors hover:bg-[#84e66d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013720] focus-visible:ring-offset-2";
const btnSecondary =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#d6ddd4] bg-white px-6 text-[15px] font-semibold text-[#013720] transition-colors hover:border-[#013720] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013720] focus-visible:ring-offset-2";

// Group thousands with a non-breaking space ("1 201"); lv-LV leaves 4-digit numbers ungrouped.
const num = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
const eur = (n: number) => `${num(n)}\u00a0€`;

function trackCall() {
  const w = window as any;
  if (typeof w.gtag_report_conversion === "function") w.gtag_report_conversion(PHONE_HREF);
}

function trackWhatsApp() {
  reportConversion(CONVERSIONS.whatsapp);
}

function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.893 3.346" />
    </svg>
  );
}

// ——— Page ———

export default function ParadaPiedzina() {
  const [showMobileBar, setShowMobileBar] = useState(false);

  // Page-specific title and description (the SPA ships one static index.html).
  useEffect(() => {
    const prevTitle = document.title;
    const meta = document.querySelector('meta[name="description"]');
    const prevDescription = meta?.getAttribute("content") ?? null;
    document.title = PAGE_TITLE;
    meta?.setAttribute("content", PAGE_DESCRIPTION);
    window.scrollTo(0, 0);
    return () => {
      document.title = prevTitle;
      if (meta && prevDescription !== null) meta.setAttribute("content", prevDescription);
    };
  }, []);

  // Mobile action bar: shown once the hero is passed, hidden while the form is on screen.
  useEffect(() => {
    const update = () => {
      const form = document.getElementById("forma");
      const formTop = form ? form.getBoundingClientRect().top : Infinity;
      setShowMobileBar(window.scrollY > 560 && formTop > window.innerHeight * 0.7);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#0d1f16] antialiased">
      <Header />

      <main>
        <Hero />
        <UseCases />
        <Process />
        <Comparison />
        <Costs />
        <Exclusions />
        <About />
        <Faq />
        <FinalCta />
      </main>

      <PageFooter />

      {/* Mobile action bar */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-[#e4e8e2] bg-white/95 px-4 py-3 backdrop-blur transition-transform duration-300 lg:hidden ${
          showMobileBar ? "translate-y-0" : "translate-y-full"
        }`}
        aria-hidden={!showMobileBar}
      >
        <div className="flex gap-3">
          <a href={PHONE_HREF} onClick={trackCall} className={`${btnSecondary} flex-1 px-4`} tabIndex={showMobileBar ? 0 : -1}>
            <Phone className="h-4 w-4" />
            Zvanīt
          </a>
          <a href="#forma" className={`${btnPrimary} flex-[1.4] px-4`} tabIndex={showMobileBar ? 0 : -1}>
            Izvērtēt parādu
          </a>
        </div>
      </div>
    </div>
  );
}

// ——— Sections ———

function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#eef1ec] bg-white/90 backdrop-blur">
      <div className={`${container} flex h-16 items-center justify-between`}>
        <Link href={PAGE_PATH} aria-label="Bez Parāda.lv">
          <img src={logoPath} alt="BEZ PARĀDA.LV" className="h-9 w-auto sm:h-10" />
        </Link>

        <div className="flex items-center gap-2 sm:gap-5">
          <a
            href={PHONE_HREF}
            onClick={trackCall}
            className="hidden items-center gap-2 text-[15px] font-semibold text-[#013720] hover:opacity-70 sm:inline-flex"
          >
            <Phone className="h-4 w-4" />
            {CONTACT_INFO.phone}
          </a>
          <a
            href={PHONE_HREF}
            onClick={trackCall}
            aria-label="Zvanīt"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d6ddd4] text-[#013720] sm:hidden"
          >
            <Phone className="h-4 w-4" />
          </a>
          <a href="#forma" className={`${btnPrimary} h-10 px-4 text-[14px] sm:px-5`}>
            Izvērtēt parādu
          </a>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="sakums" className="scroll-mt-20">
      <div className={`${container} grid gap-12 pb-16 pt-12 sm:pt-16 lg:grid-cols-12 lg:gap-16 lg:pb-24 lg:pt-24`}>
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-2 rounded-full bg-[#f1f7ef] px-3 py-1.5 text-[13px] font-semibold text-[#2f6b45]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4cbf3a]" />
            Parāda piedziņa brīdinājuma kārtībā
          </p>

          <h1 className="mt-6 text-[40px] font-semibold leading-[1.04] tracking-[-0.035em] text-[#0d1f16] sm:text-[54px] lg:text-[62px]">
            Atgūstiet parādu bez tiesas sēdēm.
          </h1>

          <p className={`${lead} mt-6 max-w-xl`}>
            Saistību piespiedu izpilde brīdinājuma kārtībā ir vienkāršota tiesas procedūra parādiem līdz
            15&nbsp;000&nbsp;EUR. Ja parādnieks 30 dienu laikā neiebilst, tiesas lēmums kļūst par izpildu
            dokumentu.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#forma" className={btnPrimary}>
              Izvērtēt manu parādu
              <ArrowRight className="h-4 w-4" />
            </a>
            <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" onClick={trackWhatsApp} className={btnSecondary}>
              <WhatsAppIcon className="h-[18px] w-[18px] text-[#25D366]" />
              Rakstīt WhatsApp
            </a>
          </div>

          <ul className="mt-8 flex flex-col gap-2.5 text-[15px] text-[#4a5a50] sm:flex-row sm:flex-wrap sm:gap-x-6">
            {["Fiksēta cena — 150 € + PVN", "Zvērinātu advokātu birojs", "Atbildam vienas dienas laikā"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#2f8a3e]" strokeWidth={2.5} />
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* Key facts */}
        <div className="lg:col-span-5 lg:pt-4">
          <div className="overflow-hidden rounded-2xl border border-[#e4e8e2] bg-white">
            <dl className="grid grid-cols-2">
              {[
                { value: "15 000 €", label: "maksimālā parāda summa" },
                { value: "30 dienas", label: "parādnieka atbildes termiņš" },
                { value: "0", label: "tiesas sēžu — viss rakstveidā" },
                { value: "no 5 €", label: "valsts nodeva" },
              ].map((f, i) => (
                <div
                  key={f.label}
                  className={`p-5 sm:p-7 ${i % 2 === 0 ? "border-r" : ""} ${i < 2 ? "border-b" : ""} border-[#e4e8e2]`}
                >
                  <dt className="sr-only">{f.label}</dt>
                  <dd className="text-[24px] font-semibold leading-tight tracking-[-0.03em] text-[#0d1f16] sm:text-[30px]">
                    {f.value}
                  </dd>
                  <dd className="mt-1.5 text-[14px] leading-snug text-[#5d6b62]">{f.label}</dd>
                </div>
              ))}
            </dl>
            <div className="flex items-center justify-between gap-4 bg-[#013720] px-5 py-4 sm:px-7">
              <span className="text-[14px] text-white/75">Advokāta atlīdzība</span>
              <span className="text-[17px] font-semibold text-white">150 € + PVN</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function UseCases() {
  return (
    <section id="kam-der" className="scroll-mt-20 border-t border-[#eef1ec] py-16 lg:py-24">
      <div className={container}>
        <div className="max-w-2xl">
          <p className={eyebrow}>Kad to var izmantot</p>
          <h2 className={`${h2} mt-3`}>Ja parāds ir pamatots ar dokumentu un samaksas termiņš ir pagājis.</h2>
          <p className={`${lead} mt-5`}>
            Pietiek ar dokumentu, kurā parādnieks apņēmies noteiktā termiņā samaksāt noteiktu summu — piemēram,
            līgumu. Der gan privātpersonām, gan uzņēmumiem, kuriem regulāri veidojas debitoru parādi.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {USE_CASES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-[#e4e8e2] p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f1f7ef]">
                <Icon className="h-5 w-5 text-[#013720]" strokeWidth={1.75} />
              </div>
              <h3 className="mt-5 text-[18px] font-semibold leading-snug tracking-[-0.02em] text-[#0d1f16]">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[#5d6b62]">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Process() {
  return (
    <section id="process" className="scroll-mt-20 bg-[#f6f8f5] py-16 lg:py-24">
      <div className={container}>
        <div className="max-w-2xl">
          <p className={eyebrow}>Kā tas notiek</p>
          <h2 className={`${h2} mt-3`}>Četri soļi līdz izpildu dokumentam</h2>
        </div>

        <ol className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-2xl bg-white p-6 ring-1 ring-[#e4e8e2]">
              <span className="text-[13px] font-semibold tabular-nums text-[#2f8a3e]">0{i + 1}</span>
              <h3 className="mt-4 text-[18px] font-semibold leading-snug tracking-[-0.02em] text-[#0d1f16]">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[#5d6b62]">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Comparison() {
  return (
    <section id="salidzinajums" className="scroll-mt-20 py-16 lg:py-24">
      <div className={container}>
        <div className="max-w-2xl">
          <p className={eyebrow}>Salīdzinājums</p>
          <h2 className={`${h2} mt-3`}>Ātrāk un lētāk nekā parastā tiesvedība</h2>
        </div>

        <div className="mt-12 overflow-hidden rounded-2xl border border-[#e4e8e2]">
          {/* Column headings */}
          <div className="grid grid-cols-2 border-b border-[#e4e8e2] md:grid-cols-[1fr_1.2fr_1.2fr]">
            <div className="hidden p-5 md:block" />
            <div className="bg-[#f1f7ef] p-4 sm:p-5">
              <p className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#2f6b45]">Brīdinājuma kārtība</p>
            </div>
            <div className="p-4 sm:p-5">
              <p className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#7a867e]">Prasības tiesvedība</p>
            </div>
          </div>

          {COMPARISON.map((row, i) => (
            <div
              key={row.label}
              className={`grid grid-cols-2 md:grid-cols-[1fr_1.2fr_1.2fr] ${i < COMPARISON.length - 1 ? "border-b border-[#e4e8e2]" : ""}`}
            >
              <div className="col-span-2 px-4 pt-4 text-[13px] font-semibold uppercase tracking-[0.06em] text-[#7a867e] md:col-span-1 md:p-5 md:text-[15px] md:normal-case md:tracking-normal md:text-[#0d1f16]">
                {row.label}
              </div>
              <div className="flex gap-2 bg-[#f1f7ef] p-4 md:bg-[#f7fbf6] md:p-5">
                <Check className="mt-0.5 hidden h-4 w-4 flex-shrink-0 text-[#2f8a3e] sm:block" strokeWidth={2.5} />
                <span className="text-[15px] font-semibold leading-snug text-[#0d1f16]">{row.ours}</span>
              </div>
              <div className="p-4 md:p-5">
                <span className="text-[15px] leading-snug text-[#5d6b62]">{row.theirs}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Costs() {
  const [raw, setRaw] = useState("");

  const amount = useMemo(() => {
    const n = parseFloat(raw.replace(/\s/g, "").replace(",", "."));
    return Number.isFinite(n) && n > 0 ? n : null;
  }, [raw]);

  const bracket = amount !== null && amount <= MAX_DEBT ? FEES.find((f) => amount <= f.max) ?? null : null;
  const overLimit = amount !== null && amount > MAX_DEBT;

  return (
    <section id="izmaksas" className="scroll-mt-20 bg-[#f6f8f5] py-16 lg:py-24">
      <div className={container}>
        <div className="max-w-2xl">
          <p className={eyebrow}>Izmaksas</p>
          <h2 className={`${h2} mt-3`}>Skaidra cena jau pašā sākumā</h2>
          <p className={`${lead} mt-5`}>
            Jūs maksājat valsts nodevu, kas atkarīga no parāda summas, un fiksētu advokāta atlīdzību.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {/* Calculator */}
          <div className="rounded-2xl bg-white p-6 ring-1 ring-[#e4e8e2] sm:p-8">
            <label htmlFor="debt-amount" className="text-[15px] font-semibold text-[#0d1f16]">
              Ievadiet parāda summu
            </label>
            <div className="relative mt-3">
              <input
                id="debt-amount"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={raw}
                onChange={(e) => setRaw(e.target.value.replace(/[^\d\s.,]/g, ""))}
                placeholder="piem., 2 400"
                className="h-14 w-full rounded-xl border border-[#d6ddd4] bg-white pl-4 pr-14 text-[20px] font-semibold tracking-[-0.02em] text-[#0d1f16] outline-none transition-colors placeholder:font-normal placeholder:text-[#a3ada6] focus:border-[#013720] focus:ring-2 focus:ring-[#013720]/10"
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[15px] font-semibold text-[#7a867e]">
                EUR
              </span>
            </div>

            {overLimit ? (
              <div className="mt-6 rounded-xl border border-[#f1dcc0] bg-[#fdf7ee] p-4 text-[15px] leading-relaxed text-[#6b4a1f]">
                Parāds pārsniedz 15&nbsp;000&nbsp;EUR, tāpēc brīdinājuma kārtība nav piemērojama. Sazinieties ar mums —
                izvērtēsim citus parāda atgūšanas ceļus.
              </div>
            ) : (
              <dl className="mt-6 divide-y divide-[#eef1ec]">
                <div className="flex items-baseline justify-between gap-4 py-3.5">
                  <dt className="text-[15px] text-[#4a5a50]">Valsts nodeva</dt>
                  <dd className="text-[17px] font-semibold tabular-nums text-[#0d1f16]">{bracket ? eur(bracket.fee) : "—"}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3.5">
                  <dt className="text-[15px] text-[#4a5a50]">Advokāta atlīdzība</dt>
                  <dd className="text-[17px] font-semibold tabular-nums text-[#0d1f16]">150 € + PVN</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3.5">
                  <dt className="text-[14px] text-[#7a867e]">Salīdzinājumam: valsts nodeva prasības tiesvedībā</dt>
                  <dd className="whitespace-nowrap text-[15px] tabular-nums text-[#7a867e]">
                    {bracket ? `${bracket.claim} €` : "—"}
                  </dd>
                </div>
              </dl>
            )}

            <details className="group mt-4">
              <summary className="cursor-pointer list-none text-[14px] font-semibold text-[#2f6b45] hover:underline [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">Skatīt pilnu valsts nodevu tabulu</span>
                <span className="hidden group-open:inline">Paslēpt tabulu</span>
              </summary>
              <div className="mt-4 overflow-hidden rounded-xl border border-[#e4e8e2]">
                <table className="w-full text-left text-[14px]">
                  <thead className="bg-[#f6f8f5] text-[12px] uppercase tracking-[0.05em] text-[#7a867e]">
                    <tr>
                      <th className="px-3 py-2.5 font-semibold">Parāds, EUR</th>
                      <th className="px-3 py-2.5 font-semibold">Brīdinājuma kārtībā</th>
                      <th className="px-3 py-2.5 font-semibold">Prasības tiesvedībā</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef1ec] tabular-nums">
                    {FEES.map((f, i) => {
                      const from = i === 0 ? 1 : FEES[i - 1].max + 1;
                      const active = bracket?.max === f.max;
                      return (
                        <tr key={f.max} className={active ? "bg-[#f1f7ef]" : undefined}>
                          <td className="px-3 py-2 text-[#4a5a50]">
                            {num(from)}–{num(f.max)}
                          </td>
                          <td className="px-3 py-2 font-semibold text-[#0d1f16]">{f.fee} €</td>
                          <td className="px-3 py-2 text-[#7a867e]">{f.claim} €</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </details>
          </div>

          {/* What the fee covers */}
          <div className="flex flex-col gap-6">
            <div className="rounded-2xl bg-white p-6 ring-1 ring-[#e4e8e2] sm:p-8">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-[#0d1f16]">Fiksētā atlīdzība ietver</h3>
                <span className="whitespace-nowrap text-[15px] font-semibold text-[#2f6b45]">150 € + PVN</span>
              </div>
              <ul className="mt-5 space-y-3.5">
                {FEE_INCLUDES.map((item) => (
                  <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-[#4a5a50]">
                    <Check className="mt-1 h-4 w-4 flex-shrink-0 text-[#2f8a3e]" strokeWidth={2.5} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-dashed border-[#cfd7cc] p-6 sm:p-8">
              <h3 className="text-[16px] font-semibold text-[#0d1f16]">Ja parādnieks iebilst</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[#5d6b62]">
                Process tiek izbeigts, bet tiesības uz parādu saglabājas — piedziņu var turpināt prasības tiesvedībā.
                Arī tajā varam Jūs pārstāvēt; izmaksas nosakām atsevišķi pēc lietas sarežģītības.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Exclusions() {
  return (
    <section id="ierobezojumi" className="scroll-mt-20 py-16 lg:py-24">
      <div className={`${container} grid gap-10 lg:grid-cols-12 lg:gap-16`}>
        <div className="lg:col-span-5">
          <p className={eyebrow}>Ierobežojumi</p>
          <h2 className={`${h2} mt-3`}>Kad šī kārtība nav piemērota</h2>
          <p className={`${lead} mt-5`}>
            Nav skaidrs, vai Jūsu gadījums atbilst? Pārbaudīsim to, pirms kaut ko iesniedzam tiesā.
          </p>
          <a href="#forma" className={`${btnPrimary} mt-8`}>
            Izvērtēt manu parādu
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <ul className="grid content-start gap-x-8 sm:grid-cols-2 lg:col-span-7">
          {EXCLUSIONS.map((item) => (
            <li key={item} className="flex gap-3 border-b border-[#eef1ec] py-4 text-[15px] leading-snug text-[#33433a]">
              <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[#f6f0ee]">
                <X className="h-3 w-3 text-[#a24b3a]" strokeWidth={3} />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="par-mums" className="scroll-mt-20 border-t border-[#eef1ec] py-16 lg:py-24">
      <div className={`${container} grid items-center gap-10 lg:grid-cols-2 lg:gap-16`}>
        <div className="overflow-hidden rounded-2xl">
          <img
            src={teamImagePath}
            alt="Zvērinātu advokātu biroja KRŪMIŅŠ komanda"
            className="aspect-[4/3] w-full object-cover"
            loading="lazy"
          />
        </div>

        <div>
          <img src={kruminsLogoPath} alt="KRŪMIŅŠ" className="h-6 w-auto opacity-80" />
          <h2 className={`${h2} mt-6`}>Jūsu lietu ved zvērināti advokāti</h2>
          <p className={`${lead} mt-5`}>
            Pakalpojumu nodrošina Zvērinātu advokātu birojs KRŪMIŅŠ SIA. Jūs saņemat atbalstu visā procesā — no
            pirmā dokumentu izvērtējuma līdz lietas nodošanai tiesu izpildītājam.
          </p>
          <ul className="mt-7 space-y-3">
            {SERVICE_INCLUDES.map((item) => (
              <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-[#33433a]">
                <FileCheck2 className="mt-0.5 h-[18px] w-[18px] flex-shrink-0 text-[#2f8a3e]" strokeWidth={1.75} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section id="buj" className="scroll-mt-20 bg-[#f6f8f5] py-16 lg:py-24">
      <div className={`${container} grid gap-10 lg:grid-cols-12 lg:gap-16`}>
        <div className="lg:col-span-4">
          <p className={eyebrow}>Jautājumi</p>
          <h2 className={`${h2} mt-3`}>Biežāk uzdotie jautājumi</h2>
        </div>

        <Accordion type="single" collapsible className="lg:col-span-8">
          {FAQ.map((item, i) => (
            <AccordionItem key={item.q} value={`q${i}`} className="border-[#dfe5dc]">
              <AccordionTrigger className="py-5 text-left text-[17px] font-semibold tracking-[-0.01em] text-[#0d1f16] hover:no-underline">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="pb-5 pr-8 text-[16px] leading-relaxed text-[#4a5a50]">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section id="forma" className="scroll-mt-20 py-16 lg:py-24">
      <div className={container}>
        <div className="grid overflow-hidden rounded-3xl bg-[#013720] lg:grid-cols-2">
          <div className="p-8 sm:p-12 lg:p-14">
            <h2 className="text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-[42px]">
              Jums ir neatgūts parāds? Neatlieciet to.
            </h2>
            <p className="mt-5 text-[17px] leading-relaxed text-white/75">
              Pastāstiet īsi par situāciju. Izvērtēsim, vai parādu var atgūt vienkāršotā tiesas procedūrā, un
              sazināsimies vienas dienas laikā.
            </p>

            <div className="mt-10 space-y-4">
              <a href={PHONE_HREF} onClick={trackCall} className="flex items-center gap-3 text-white hover:opacity-80">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10">
                  <Phone className="h-4 w-4" />
                </span>
                <span className="text-[17px] font-semibold">{CONTACT_INFO.phone}</span>
              </a>
              <a
                href={WHATSAPP_HREF}
                target="_blank"
                rel="noopener noreferrer"
                onClick={trackWhatsApp}
                className="flex items-center gap-3 text-white hover:opacity-80"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10">
                  <WhatsAppIcon className="h-[18px] w-[18px]" />
                </span>
                <span className="text-[17px] font-semibold">Rakstīt WhatsApp</span>
              </a>
              <a href={`mailto:${CONTACT_INFO.email}`} className="flex items-center gap-3 text-white hover:opacity-80">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10">
                  <Mail className="h-4 w-4" />
                </span>
                <span className="text-[17px] font-semibold">{CONTACT_INFO.email}</span>
              </a>
            </div>
          </div>

          <div className="bg-white p-6 sm:p-10 lg:m-3 lg:rounded-[20px] lg:p-10">
            <LeadForm />
          </div>
        </div>
      </div>
    </section>
  );
}

// ——— Lead form ———

const inputClass =
  "h-12 w-full rounded-xl border border-[#d6ddd4] bg-white px-4 text-[16px] text-[#0d1f16] outline-none transition-colors placeholder:text-[#a3ada6] focus:border-[#013720] focus:ring-2 focus:ring-[#013720]/10";
const labelClass = "mb-1.5 block text-[14px] font-semibold text-[#0d1f16]";

function LeadForm() {
  const [values, setValues] = useState({ name: "", phone: "", email: "", amount: "", details: "" });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  const validate = () => {
    const next: Record<string, string> = {};
    if (values.name.trim().length < 2) next.name = "Lūdzu, norādiet vārdu un uzvārdu.";
    if (values.phone.replace(/\D/g, "").length < 8) next.phone = "Lūdzu, norādiet tālruņa numuru.";
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) next.email = "Lūdzu, norādiet derīgu e-pastu.";
    if (!consent) next.consent = "Lūdzu, apstipriniet piekrišanu.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending" || !validate()) return;
    setStatus("sending");

    // The notification email adds +371 itself, so send the local number only.
    const phone = values.phone.replace(/\s/g, "").replace(/^(\+|00)371/, "");
    const message = [
      values.amount.trim() && `Parāda summa: ${values.amount.trim()} EUR`,
      values.details.trim() && `Situācija: ${values.details.trim()}`,
      `Lapa: bezparada.lv${PAGE_PATH}`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await apiRequest("POST", "/api/contact", {
        name: values.name.trim(),
        email: values.email.trim(),
        phone,
        subject: LEAD_SUBJECT,
        message,
      });
      reportConversion(CONVERSIONS.leadForm);
      setStatus("sent");
    } catch (err) {
      console.error("Lead form failed:", err);
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <div className="flex h-full flex-col items-center justify-center py-10 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#94f27f]">
          <Check className="h-7 w-7 text-[#013720]" strokeWidth={3} />
        </div>
        <h3 className="mt-6 text-[24px] font-semibold tracking-[-0.02em] text-[#0d1f16]">Paldies, pieprasījums saņemts</h3>
        <p className="mt-3 max-w-sm text-[16px] leading-relaxed text-[#5d6b62]">
          Izskatīsim Jūsu situāciju un sazināsimies vienas dienas laikā. Ja jautājums ir steidzams, zvaniet{" "}
          <a href={PHONE_HREF} onClick={trackCall} className="whitespace-nowrap font-semibold text-[#013720] underline underline-offset-2">
            {CONTACT_INFO.phone}
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-[#0d1f16]">Pieprasīt parāda izvērtējumu</h3>

      <div>
        <label htmlFor="lf-name" className={labelClass}>Vārds, uzvārds vai uzņēmums</label>
        <input id="lf-name" autoComplete="name" value={values.name} onChange={set("name")} className={inputClass} />
        {errors.name && <p className="mt-1.5 text-[13px] text-[#b42318]">{errors.name}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lf-phone" className={labelClass}>Tālrunis</label>
          <div className="flex">
            <span className="flex h-12 items-center rounded-l-xl border border-r-0 border-[#d6ddd4] bg-[#f6f8f5] px-3 text-[15px] text-[#5d6b62]">
              +371
            </span>
            <input
              id="lf-phone"
              type="tel"
              autoComplete="tel-national"
              value={values.phone}
              onChange={set("phone")}
              className={`${inputClass} rounded-l-none`}
            />
          </div>
          {errors.phone && <p className="mt-1.5 text-[13px] text-[#b42318]">{errors.phone}</p>}
        </div>
        <div>
          <label htmlFor="lf-email" className={labelClass}>E-pasts</label>
          <input id="lf-email" type="email" autoComplete="email" value={values.email} onChange={set("email")} className={inputClass} />
          {errors.email && <p className="mt-1.5 text-[13px] text-[#b42318]">{errors.email}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="lf-amount" className={labelClass}>
          Parāda summa, EUR <span className="font-normal text-[#7a867e]">(ja zināma)</span>
        </label>
        <input id="lf-amount" inputMode="decimal" value={values.amount} onChange={set("amount")} className={inputClass} />
      </div>

      <div>
        <label htmlFor="lf-details" className={labelClass}>
          Īsi par situāciju <span className="font-normal text-[#7a867e]">(neobligāti)</span>
        </label>
        <textarea
          id="lf-details"
          rows={3}
          value={values.details}
          onChange={set("details")}
          placeholder="Piem., klients nav apmaksājis rēķinu par pakalpojumiem"
          className={`${inputClass} h-auto resize-none py-3`}
        />
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-[14px] leading-relaxed text-[#5d6b62]">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1 h-4 w-4 flex-shrink-0 accent-[#013720]"
          />
          <span>
            Piekrītu, ka mani dati tiek apstrādāti, lai sazinātos par šo pieprasījumu.{" "}
            <Link href="/privatums" className="font-semibold text-[#013720] underline underline-offset-2">
              Privātuma politika
            </Link>
          </span>
        </label>
        {errors.consent && <p className="mt-1.5 text-[13px] text-[#b42318]">{errors.consent}</p>}
      </div>

      {status === "error" && (
        <p className="rounded-xl bg-[#fef3f2] p-3 text-[14px] leading-relaxed text-[#b42318]">
          Neizdevās nosūtīt pieprasījumu. Lūdzu, mēģiniet vēlreiz vai zvaniet {CONTACT_INFO.phone}.
        </p>
      )}

      <button type="submit" disabled={status === "sending"} className={`${btnPrimary} w-full disabled:opacity-60`}>
        {status === "sending" ? "Sūtām…" : "Nosūtīt pieprasījumu"}
        {status !== "sending" && <ArrowRight className="h-4 w-4" />}
      </button>
    </form>
  );
}

// ——— Footer ———

function PageFooter() {
  return (
    <footer className="border-t border-[#eef1ec] pb-28 pt-12 lg:pb-12">
      <div className={`${container} flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between`}>
        <div>
          <div className="flex items-center gap-6">
            <img src={logoPath} alt="BEZ PARĀDA.LV" className="h-8 w-auto" />
            <span className="h-6 w-px bg-[#e4e8e2]" />
            <img src={kruminsLogoPath} alt="KRŪMIŅŠ" className="h-5 w-auto opacity-70" />
          </div>
          <p className="mt-5 text-[14px] leading-relaxed text-[#7a867e]">
            Zvērinātu advokātu birojs KRŪMIŅŠ SIA · {CONTACT_INFO.addressInline}
            <br />
            {CONTACT_INFO.phone} · {CONTACT_INFO.email}
          </p>
        </div>
        <div className="flex flex-col gap-3 text-[14px] text-[#7a867e] lg:items-end">
          <div className="flex gap-5">
            <Link href="/privatums" className="hover:text-[#0d1f16]">Privātums</Link>
            <Link href="/sikdatnes" className="hover:text-[#0d1f16]">Sīkdatnes</Link>
          </div>
          <p>© {new Date().getFullYear()} Zvērinātu advokātu birojs KRŪMIŅŠ SIA</p>
        </div>
      </div>
    </footer>
  );
}
