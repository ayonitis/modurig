import Image from "next/image";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell-container footer-grid">
        <div className="footer-brand">
          <a href="/" aria-label="ModuRig home">
            <Image className="logo-for-light" src="/brand/modurig-logo.svg" width={126} height={32} alt="" />
            <Image className="logo-for-dark" src="/brand/modurig-logo-light.svg" width={126} height={32} alt="" />
          </a>
          <p>Everything you need to build better.</p>
        </div>
        <nav aria-label="Explore" className="footer-links">
          <h2>Explore</h2>
          <a href="/components/">Components</a>
          <a href="/compare/">Compare</a>
          <a href="/builder/">PC Builder</a>
        </nav>
        <nav aria-label="Retailer information" className="footer-links">
          <h2>Retailer information</h2>
          <a href="/retailers/">Retailers</a>
          <a href="/deals/">Deals</a>
          <a href="/about/#partnership">Retailer partnership</a>
        </nav>
        <nav aria-label="ModuRig information" className="footer-links">
          <h2>ModuRig</h2>
          <a href="/about/">About</a>
          <a href="/faq/">FAQ</a>
          <a href="/contact/">Contact &amp; support</a>
          <a href="/workspace/#favourites">Favourites</a>
          <a href="/workspace/#saved-builds">Saved Builds</a>
        </nav>
      </div>
      <div className="shell-container footer-bottom"><span>Bangladesh · BDT (৳)</span><span>Product and retailer information is curated demo data.</span></div>
    </footer>
  );
}
