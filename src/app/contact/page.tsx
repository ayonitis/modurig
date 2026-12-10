import { pageMetadata } from "@/lib/metadata";
import { ContactDemo } from "@/components/contact-demo";
import "@/components/discovery-pages.css";
import "@/components/workspace.css";

export const metadata = pageMetadata("/contact/", "Contact and support", "Find ModuRig demo support and try a local contact form that does not send or store messages.", false);

export default function ContactPage() {
  return <div className="shell-container discovery-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Contact and support</li></ol></nav>
    <header className="discovery-heading"><h1>Contact and support</h1><p>Try the demo form or check the FAQ for help with prices, compatibility and workspace storage.</p></header>
    <section className="support-section" aria-labelledby="contact-title"><h2 id="contact-title">Demo contact form</h2>
      <p>This form validates a sample message in your browser. It does not transmit or store the message. Use example text rather than personal information.</p>
      <ContactDemo />
    </section>
    <nav className="hero-actions" aria-label="More support"><a className="text-link" href="/faq/">Read the FAQ</a><a className="text-link" href="/about/#partnership">Retailer partnership information</a></nav>
  </div>;
}
