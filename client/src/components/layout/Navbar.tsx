import { Link, useLocation } from "wouter";
import { Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";

import logoImg from "@assets/Снимок_экрана_2025-11-19_005942_1772014501871.jpg";

import avatarImg from "@assets/photo_5258190085696459896_y_1772021882350.jpg";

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
          <div className="flex items-center gap-12">
            <Link href="/" className="flex-shrink-0">
              <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-primary/20 shadow-lg hover:scale-105 transition-transform duration-500">
                <img src={avatarImg} alt="Марина Ковалевская" className="w-full h-full object-cover" />
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-12">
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
          </div>

          <div className="flex items-center">
            <Link href="/book" className="hidden sm:block">
              <Button className="rounded-full px-8 h-12 bg-primary text-primary-foreground shadow-xl shadow-primary/20 hover:scale-105 transition-all duration-500 font-semibold uppercase tracking-wider text-[10px]">
                Записаться
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
