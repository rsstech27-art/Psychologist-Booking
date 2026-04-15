import { MapPin, Phone } from "lucide-react";
import { Link } from "wouter";
import { SiTelegram } from "react-icons/si";

export function Footer() {
  return (
    <footer className="glass-panel border-t border-border mt-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-6">
              <span className="font-display font-semibold text-xl text-foreground">Марина Ковалевская</span>
            </Link>
            <p className="text-muted-foreground max-w-sm mb-6 text-balance">
              Безопасное пространство для вашей души. Профессиональная психологическая поддержка и самопознание.
            </p>
          </div>
          
          <div>
            <h4 className="font-display font-semibold text-lg mb-6">Контакты</h4>
            <ul className="space-y-4 text-muted-foreground">
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary/70" />
                <span>+7 (914) 547 2112</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-primary/70 mt-1" />
                <span>г. Хабаровск, ул. Пушкина, д.40, каб. 10</span>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-display font-semibold text-lg mb-6">Ссылки</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/" className="text-muted-foreground hover:text-primary transition-colors">Главная</Link>
              </li>
              <li>
                <Link href="/blog" className="text-muted-foreground hover:text-primary transition-colors">Блог</Link>
              </li>
              <li>
                <Link href="/services" className="text-muted-foreground hover:text-primary transition-colors">Услуги</Link>
              </li>
              <li>
                <a
                  href="https://t.me/kovalevskaya_marina_psycholog"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mt-1"
                  data-testid="link-telegram"
                >
                  <SiTelegram className="w-4 h-4" />
                  Telegram
                </a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Марина Ковалевская
          </p>
          <div className="flex flex-col md:flex-row gap-4 text-sm text-muted-foreground items-center">
            <Link href="/privacy" className="hover:text-primary transition-colors" data-testid="link-privacy">
              Политика конфиденциальности
            </Link>
            <Link href="/consent" className="hover:text-primary transition-colors" data-testid="link-consent">
              Согласие на обработку персональных данных
            </Link>
            <a
              href="https://www.ai-rss.ru"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors"
              data-testid="link-developer"
            >
              Разработка сайта: ai-rss.ru
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
