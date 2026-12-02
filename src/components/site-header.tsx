"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { Bookmark, Heart, Menu, Search, X } from "lucide-react";
import { useRef } from "react";
import { categories } from "@/lib/discovery";
import { ThemeControl } from "./theme-control";
import "./site-header.css";

const primaryLinks = [
  ["Components", "/components"],
  ["Compare", "/compare"],
  ["PC Builder", "/builder"],
  ["Retailers", "/retailers"],
  ["Deals", "/deals"],
  ["About", "/about"],
] as const;

function ComponentSearch({ mobile = false }: { mobile?: boolean }) {
  const inputId = mobile ? "mobile-site-search" : "site-search";
  return (
    <form action="/components/" className={`site-header__search${mobile ? " site-header__search--mobile" : " site-header__search--wide"}`} method="get" role="search">
      <label className="site-header__sr-only" htmlFor={inputId}>Search components</label>
      <input id={inputId} name="query" placeholder="Search components" type="search" />
      <button aria-label="Submit component search" type="submit"><Search aria-hidden="true" size={20} strokeWidth={1.5} /></button>
    </form>
  );
}

export function SiteHeader() {
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const mobileNavigation = useRef<HTMLDetailsElement>(null);
  const mobileTrigger = useRef<HTMLElement>(null);

  function closeMobileNavigation(restoreFocus = false) {
    if (!mobileNavigation.current) return;
    mobileNavigation.current.open = false;
    if (restoreFocus) mobileTrigger.current?.focus();
  }

  function renderPrimaryLinks(mobile = false) {
    return primaryLinks.map(([label, href]) => {
      const isCurrent = pathname === href;
      const isSection = isCurrent || pathname.startsWith(`${href}/`);

      return (
        <a
          aria-current={isCurrent ? "page" : undefined}
          className={isSection ? "site-header__link--current" : undefined}
          href={`${href}/`}
          key={href}
          onClick={mobile ? () => closeMobileNavigation() : undefined}
        >
          {label}
        </a>
      );
    });
  }

  function renderCategoryLinks(mobile = false) {
    return categories.map(({ label, slug }) => {
      const href = `/components/${slug}`;
      const isCurrent = pathname === href;

      return (
        <a
          aria-current={isCurrent ? "page" : undefined}
          className={isCurrent ? "site-header__link--current" : undefined}
          href={`${href}/`}
          key={slug}
          onClick={mobile ? () => closeMobileNavigation() : undefined}
        >
          {label}
        </a>
      );
    });
  }

  function renderWorkspaceLinks(mobile = false) {
    return (
      <>
        <a
          aria-label="Favourites"
          className="site-header__workspace-link"
          href="/workspace/#favourites"
          onClick={mobile ? () => closeMobileNavigation() : undefined}
        >
          <Heart aria-hidden="true" size={20} strokeWidth={1.5} />
          <span>Favourites</span>
        </a>
        <a
          aria-label="Saved builds"
          className="site-header__workspace-link"
          href="/workspace/#saved-builds"
          onClick={mobile ? () => closeMobileNavigation() : undefined}
        >
          <Bookmark aria-hidden="true" size={20} strokeWidth={1.5} />
          <span>Saved builds</span>
        </a>
      </>
    );
  }

  return (
    <header className="site-header">
      <div className="site-header__container site-header__masthead">
        <a aria-label="ModuRig home" className="site-header__logo" href="/">
          <Image
            alt=""
            className="site-header__logo-default brand-logo-dark"
            height={32}
            src="/brand/modurig-logo.svg"
            width={126}
          />
          <Image
            alt=""
            className="site-header__logo-inverse brand-logo-light"
            height={32}
            src="/brand/modurig-logo-light.svg"
            width={126}
          />
        </a>

        <ComponentSearch />

        <div className="site-header__utility">
          {renderWorkspaceLinks()}
        </div>

        <ThemeControl />

        <details
          className="site-header__mobile"
          ref={mobileNavigation}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) closeMobileNavigation();
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && mobileNavigation.current?.open) {
              event.preventDefault();
              closeMobileNavigation(true);
            }
          }}
        >
          <summary ref={mobileTrigger}>
            <Menu aria-hidden="true" className="site-header__menu-open" size={22} strokeWidth={1.5} />
            <X aria-hidden="true" className="site-header__menu-close" size={22} strokeWidth={1.5} />
            <span className="site-header__sr-only">Menu</span>
          </summary>
          <div className="site-header__mobile-panel">
            <nav aria-label="Main navigation" className="site-header__mobile-primary">
              {renderPrimaryLinks(true)}
            </nav>
            <nav aria-label="Component categories" className="site-header__mobile-categories">
              {renderCategoryLinks(true)}
            </nav>
            <div className="site-header__mobile-workspace">
              {renderWorkspaceLinks(true)}
            </div>
          </div>
        </details>
        <ComponentSearch mobile />
      </div>

      <div className="site-header__navigation">
        <div className="site-header__container site-header__navigation-inner">
          <nav aria-label="Main navigation" className="site-header__primary">
            {renderPrimaryLinks()}
          </nav>
          <nav aria-label="Component categories" className="site-header__categories">
            {renderCategoryLinks()}
          </nav>
        </div>
      </div>
    </header>
  );
}
