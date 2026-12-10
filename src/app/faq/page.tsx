import { pageMetadata } from "@/lib/metadata";
import "@/components/discovery-pages.css";
import "@/components/workspace.css";

export const metadata = pageMetadata("/faq/", "Frequently asked questions", "Find answers about demo prices, sponsored listings, compatibility checks and browser-local storage.");
const questions = [
  ["What is ModuRig?", "A Bangladesh-focused demo for discovering PC components, comparing specifications and planning builds."],
  ["Are listed prices live?", "Prices, availability and timestamps come from curated sample fixtures. They are not current retailer quotes."],
  ["Can I buy products here?", "ModuRig supports research and build planning. The demo has no purchasing or checkout."],
  ["How are retailer offers ranked?", "Sponsored offers appear first. Within each group, priced offers are shown in ascending order. The independently calculated lowest listed price includes unavailable offers with known prices."],
  ["What does Sponsored mean?", "It indicates higher placement within a demo offer comparison. It does not indicate a lower price, endorsement or real partnership."],
  ["How does product comparison work?", "Select two to four distinct products from the same category to compare known specifications and listed demo prices."],
  ["What compatibility does the PC Builder check?", "The Builder checks recorded sockets, RAM type, motherboard and case form factors, some cooler and graphics clearances, storage support and power headroom."],
  ["Are compatibility results guaranteed?", "No. The checks depend on demo data and do not cover all hardware details. Check manufacturer documentation before using any real parts."],
  ["Where are saved builds and favourites stored?", "They stay in this browser for this site. Clearing site data removes them. They are not synced to other devices."],
  ["Do I need an account?", "No account is required. The demo does not create accounts or collect login details."],
];

export default function FaqPage() {
  return <div className="shell-container discovery-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">FAQ</li></ol></nav>
    <header className="discovery-heading"><h1>Frequently asked questions</h1><p>How ModuRig handles prices, compatibility and browser-local saves.</p></header>
    <section className="support-section" aria-label="Questions and answers">{questions.map(([question, answer]) =>
      <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</section>
    <nav className="hero-actions" aria-label="More information"><a className="text-link" href="/about/">About ModuRig</a><a className="text-link" href="/contact/">Contact and support</a></nav>
  </div>;
}
