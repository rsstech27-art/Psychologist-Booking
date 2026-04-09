import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatePresence, motion } from "framer-motion";
import logoImg from "@assets/Снимок_экрана_2025-11-19_005942_1775735139900.jpg";

export function Navbar() {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Главная" },
    { href: "/blog", label: "Блог" },
    { href: "/services", label: "Услуги" },
    { href: "/admin", label: "Личный кабинет" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-b-white/10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">

          {/* Brand: logo circle + name (both mobile & desktop) */}
          <Link href="/" className="flex items-center gap-3 flex-shrink-0">
            <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-primary/40 flex-shrink-0" data-testid="logo-circle">
              <img src={logoImg} alt="Логотип" className="w-full h-full object-cover" />
            </div>
            <span className="text-xs font-semibold tracking-[0.15em] uppercase text-foreground opacity-75 leading-snug">
              Марина<br />Ковалевская
            </span>
          </Link>

          {/* Right side: nav links + button grouped together */}
          <div className="flex items-center gap-8">
            <nav className="hidden md:flex items-center gap-10">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-xs font-semibold tracking-[0.2em] uppercase transition-all duration-300 hover:text-primary ${
                    location === link.href ? "text-primary scale-105" : "text-foreground opacity-60"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <Link href="/book" className="hidden sm:block">
              <Button className="rounded-full px-8 h-11 bg-primary text-primary-foreground shadow-xl shadow-primary/20 hover:scale-105 transition-all duration-500 font-semibold uppercase tracking-wider text-[10px]">
                Записаться
              </Button>
            </Link>

            {/* Burger — mobile only */}
            <button
              className="md:hidden p-2 rounded-full hover:bg-primary/10 transition-colors"
              onClick={() => setMobileOpen((v) => !v)}
              data-testid="button-mobile-menu"
              aria-label="Меню"
            >
              {mobileOpen ? <X className="w-5 h-5 text-foreground" /> : <Menu className="w-5 h-5 text-foreground" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="md:hidden overflow-hidden border-t border-white/10 bg-background/95 backdrop-blur-md"
          >
            <nav className="flex flex-col px-6 py-4 gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`py-3 text-sm font-semibold tracking-[0.15em] uppercase transition-all duration-200 border-b border-white/10 last:border-0 ${
                    location === link.href ? "text-primary" : "text-foreground opacity-60"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/book" onClick={() => setMobileOpen(false)}>
                <Button className="rounded-full w-full mt-3 h-12 bg-primary text-primary-foreground font-semibold uppercase tracking-wider text-xs">
                  Записаться
                </Button>
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
