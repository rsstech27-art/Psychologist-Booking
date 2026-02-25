import { Link, useLocation } from "wouter";
import { Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";

import logoImg from "@assets/Снимок_экрана_2025-11-19_005942_1772014501871.jpg";

export function Navbar() {
  const [location] = useLocation();

  const navLinks = [
    { href: "/", label: "Главная" },
    { href: "/blog", label: "Блог" },
    { href: "/services", label: "Услуги" },
    { href: "/admin", label: "Личный кабинет" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b-white/10 border-b">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-24 items-center justify-between">
          <Link href="/" className="flex items-center gap-4 group">
            <div className="bg-primary/20 p-0 overflow-hidden rounded-xl group-hover:scale-110 transition-transform duration-500 border border-primary/30 w-14 h-14 flex items-center justify-center shadow-lg">
              <img src={logoImg} alt="Logo" className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-semibold text-2xl tracking-tight text-foreground">
                Марина Ковалевская
              </span>
              <span className="text-[10px] uppercase tracking-[0.3em] text-primary font-medium opacity-80">
                Психолог-консультант
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-10">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className={`text-sm font-medium tracking-widest uppercase transition-all duration-300 hover:text-primary ${
                  location === link.href ? "text-primary scale-105" : "text-muted-foreground opacity-70"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center">
            <Link href="/book" className="hidden sm:block">
              <Button className="rounded-full px-8 h-12 bg-primary text-primary-foreground shadow-xl shadow-primary/20 hover:scale-105 transition-all duration-500 font-semibold uppercase tracking-wider text-xs">
                Записаться
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
