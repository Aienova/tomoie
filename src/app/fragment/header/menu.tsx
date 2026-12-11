"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import menuData from "@/app/data/menu.json";
import { useLanguage } from "@/app/language-system";
import { getLocalizedText, normalizeUrl, type LocalizedText, withBasePath } from "@/app/router";

interface MenuItem {
  label: LocalizedText;
  url: string;
  icon?: string;
  submenu?: MenuItem[];
}

const menuItems = menuData as MenuItem[];

/** Label shown next to the burger icon so visitors immediately understand what it does. */
const TOGGLE_LABEL: LocalizedText = {
  fr: "Changer de page",
  en: "Change page",
  es: "Cambiar de página",
  de: "Seite wechseln",
  it: "Cambia pagina",
  pt: "Mudar de página",
  nl: "Pagina wijzigen"
};

interface TomoieMenuProps {
  logo: string;
}

/** Renders the site-wide burger navigation drawer. */
export default function TomoieMenu({ logo }: TomoieMenuProps) {
  const { language } = useLanguage();
  const pathname = normalizeUrl(usePathname() ?? "/");
  const [isOpen, setIsOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const close = () => setIsOpen(false);

  return (
    <>
      <button
        type="button"
        className="tomoie-menu-toggle"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((value) => !value)}
      >
        <i className={isOpen ? "fa fa-times" : "fa fa-bars"} aria-hidden="true" />
        <span>{getLocalizedText(TOGGLE_LABEL, language)}</span>
      </button>

      <div className="tomoie-menu-backdrop" data-open={isOpen} onClick={close} aria-hidden="true" />

      <aside className="tomoie-menu" data-open={isOpen}>
        <div className="tomoie-menu__brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={withBasePath(logo)} alt="Tomoie" />
        </div>

        <nav>
          <ul className="tomoie-menu__nav-list">
            {menuItems.map((item, index) => {
              const hasSubmenu = Array.isArray(item.submenu) && item.submenu.length > 0;
              const submenuHasActiveChild = hasSubmenu && item.submenu!.some((sub) => sub.url === pathname);
              const isActive = item.url === pathname || submenuHasActiveChild;
              const isExpanded = expanded === item.url || submenuHasActiveChild;
              const key = `${item.url}-${index}`;

              return (
                <li key={key} className="tomoie-menu__item-wrapper">
                  {hasSubmenu ? (
                    <button
                      type="button"
                      className={`tomoie-menu__item${isActive ? " tomoie-menu__item--active" : ""}`}
                      onClick={() => setExpanded(isExpanded ? null : item.url)}
                    >
                      {item.icon ? <i className={`${item.icon} tomoie-menu__item-icon`} aria-hidden="true" /> : null}
                      <span className="tomoie-menu__item-label">{getLocalizedText(item.label, language)}</span>
                      <i
                        className={`fa fa-angle-right tomoie-menu__item-chevron${isExpanded ? " tomoie-menu__item-chevron--open" : ""}`}
                        aria-hidden="true"
                      />
                    </button>
                  ) : (
                    <Link
                      href={item.url}
                      className={`tomoie-menu__item${isActive ? " tomoie-menu__item--active" : ""}`}
                      onClick={close}
                    >
                      {item.icon ? <i className={`${item.icon} tomoie-menu__item-icon`} aria-hidden="true" /> : null}
                      <span className="tomoie-menu__item-label">{getLocalizedText(item.label, language)}</span>
                    </Link>
                  )}

                  {hasSubmenu && isExpanded ? (
                    <ul className="tomoie-menu__submenu">
                      {item.submenu!.map((subItem, subIndex) => (
                        <li key={`${subItem.url}-${subIndex}`}>
                          <Link
                            href={subItem.url}
                            className={`tomoie-menu__submenu-item${subItem.url === pathname ? " tomoie-menu__submenu-item--active" : ""}`}
                            onClick={close}
                          >
                            {getLocalizedText(subItem.label, language)}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
}
