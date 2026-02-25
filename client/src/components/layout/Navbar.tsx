import { Link, useLocation } from "wouter";
import { Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [location] = useLocation();

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/services", label: "Services & Fees" },
    { href: "/admin", label: "Dashboard" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b-0 shadow-sm shadow-primary/5">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-primary/10 p-2 rounded-xl group-hover:bg-primary/20 transition-colors duration-300">
              <Leaf className="w-6 h-6 text-primary" />
            </div>
            <span className="font-display font-semibold text-xl tracking-tight text-foreground">
              Dr. Elena Rostova
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className={`text-sm font-medium transition-colors duration-200 hover:text-primary ${
                  location === link.href ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center">
            <Link href="/book" className="hidden sm:block">
              <Button className="rounded-full px-6 shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5">
                Book Consultation
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
