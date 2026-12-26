"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useRef, useState } from "react"
import { Menu, X } from "lucide-react"
import { useLanguage } from "@/components/language-provider"

const navLinkClass = "rounded-full border border-transparent text-sm font-medium text-muted-foreground transition-colors " +
  "hover:border-accent hover:bg-accent/10 hover:text-accent " +
  "focus-visible:border-accent focus-visible:bg-accent/10 focus-visible:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent " +
  "aria-[current=page]:not-hover:not-focus-visible:bg-primary/10 aria-[current=page]:not-hover:not-focus-visible:text-primary"

export function SiteHeader() {
  const { lang, setLang, tr } = useLanguage()
  const [mobileOpen, setMobileOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  const pathname = usePathname()
  const links = [
    { href: "/", label: tr.nav.home },
    { href: "/singles", label: tr.nav.singles },
    { href: "/albums", label: tr.nav.albums },
    { href: "/videos", label: tr.nav.videos },
    { href: "/letras", label: tr.nav.lyrics },
    { href: "/grupo", label: tr.nav.about },
    { href: "/contacto", label: tr.nav.contact },
    ...(pathname === "/" ? [{ href: "/studio", label: "Studio" }] : []),
  ]
  const isCurrent = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href + "/"))

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !mobileOpen) return
        setMobileOpen(false)
        menuButton.current?.focus()
      }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 md:px-6">
        <Link
          href="/"
          aria-label="Son Ceibe · Inicio"
          className="flex shrink-0 items-center gap-2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:gap-2.5"
        >
          <img
            src="/son-ceibe-logo.webp"
            alt=""
            className="size-9 rounded-full object-cover"
          />
          <span className="whitespace-nowrap font-uncial text-xl leading-none text-accent sm:text-2xl">Son Ceibe</span>
        </Link>

        <nav className="hidden items-center gap-0.5 rounded-full border border-border bg-card/60 p-1 lg:flex" aria-label="Principal">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isCurrent(link.href) ? "page" : undefined}
              className={navLinkClass + " inline-flex min-h-9 items-center whitespace-nowrap px-3"}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <div
            className="flex items-center rounded-full border border-border bg-card p-0.5 text-xs font-semibold"
            role="group"
            aria-label={tr.footer.language}
          >
            {(["gl", "es"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                aria-pressed={lang === code}
                className={"rounded-full px-3 py-1 transition-colors " + (
                  lang === code
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {code === "gl" ? "GL" : "ES"}
              </button>
            ))}
          </div>

          <button
            ref={menuButton}
            type="button"
            onClick={() => setMobileOpen(open => !open)}
            className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? (lang === "gl" ? "Pechar menú" : "Cerrar menú") : "Abrir menú"}
          >
            {mobileOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <nav
        id="mobile-navigation"
        className={"absolute inset-x-4 top-full mt-2 max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-2xl border border-border bg-background p-2 shadow-xl sm:left-auto sm:w-72 lg:hidden " + (mobileOpen ? "grid gap-1" : "hidden")}
        aria-label={lang === "gl" ? "Móbil" : "Móvil"}
      >
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isCurrent(link.href) ? "page" : undefined}
            onClick={() => setMobileOpen(false)}
            className={navLinkClass + " flex min-h-11 items-center px-4"}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
