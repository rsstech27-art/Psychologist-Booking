import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Brain, Heart, Shield, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import heroImage from "@assets/photo_6020685512471328511_x_1772012520524.jpeg";
import avatarImg from "@assets/photo_5258190085696459896_y_1772021882350.jpg";

const directions = {
  psychology: {
    label: "Психология",
    tagline: "Личная работа — в глубину",
    description:
      "Индивидуальная психотерапия помогает разобраться с тревогой, страхами, отношениями, потерями и жизненными кризисами. Мы работаем с корнями — не с симптомами.",
    points: [
      "Тревога, панические атаки, фобии",
      "Отношения и созависимость",
      "Горе, потеря, развод",
      "Выгорание и потеря смысла",
      "Травмы и сложный опыт",
    ],
  },
  coaching: {
    label: "Коучинг",
    tagline: "Бизнес и результат — в рост",
    description:
      "Коучинг для тех, кто уже справляется, но хочет большего. Работаем с целями, ресурсами и ограничивающими установками — системно и без лишней «психологии».",
    points: [
      "Финансовые блоки и самосаботаж",
      "Лидерство и управление командой",
      "Принятие сложных решений",
      "Баланс карьеры и личной жизни",
      "Уверенность и переговоры",
    ],
  },
};

export default function Home() {
  const [activeDir, setActiveDir] = useState<"psychology" | "coaching">("psychology");
  const dir = directions[activeDir];

  return (
    <div className="min-h-screen flex flex-col w-full overflow-hidden bg-background">
      {/* Hero Section */}
      <section className="relative pt-24 pb-20 lg:pt-28 lg:pb-24 overflow-hidden">
        <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="max-w-4xl flex flex-col items-center"
            >
              <span className="inline-block py-1 px-4 rounded-full bg-primary/20 text-primary font-medium text-xs mb-8 tracking-[0.2em] uppercase border border-primary/30">
                Дипломированный психолог
              </span>
              
              <div className="flex flex-col md:flex-row items-center gap-8 mb-8">
                <div className="w-64 h-auto md:w-80 flex-shrink-0 shadow-2xl relative z-10 overflow-hidden rounded-2xl">
                  <img 
                    src={avatarImg} 
                    alt="Марина Ковалевская" 
                    className="w-full h-full object-cover" 
                  />
                </div>
                <div className="flex flex-col text-left">
                  <h1 className="text-5xl lg:text-7xl xl:text-8xl font-display font-medium text-foreground leading-[1.1] text-balance mb-6">
                    Марина Ковалевская
                  </h1>
                  <p className="text-xl lg:text-2xl text-muted-foreground leading-relaxed max-w-2xl text-balance font-light">
                    Профессиональная психологическая поддержка. Помощь в преодолении тревоги, стресса и поиске гармонии в жизни.
                  </p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <Link href="/book">
                  <Button size="lg" className="rounded-full px-10 text-base h-16 shadow-2xl shadow-primary/40 hover:shadow-primary/60 transition-all duration-500 hover:-translate-y-1 w-full sm:w-auto bg-primary text-primary-foreground">
                    Записаться на консультацию
                  </Button>
                </Link>
                <Link href="/services">
                  <Button size="lg" variant="outline" className="rounded-full px-10 text-base h-16 glass-panel border-white/20 hover:bg-white/10 w-full sm:w-auto transition-all text-foreground">
                    Услуги и стоимость
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      {/* Directions Section */}
      <section className="py-16 relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-10"
          >
            <h2 className="text-sm uppercase tracking-[0.3em] text-primary font-medium opacity-70">Направления работы</h2>

            {/* Toggle tabs */}
            <div className="flex gap-3">
              {(["psychology", "coaching"] as const).map((key) => (
                <button
                  key={key}
                  onClick={() => setActiveDir(key)}
                  data-testid={`direction-tab-${key}`}
                  className={`px-8 py-3 rounded-full text-sm font-semibold tracking-wide transition-all duration-300 border-2 ${
                    activeDir === key
                      ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/30"
                      : "bg-transparent text-foreground border-primary/30 hover:border-primary/60"
                  }`}
                >
                  {directions[key].label}
                </button>
              ))}
            </div>

            {/* Card */}
            <div className="relative overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDir}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.35, ease: "easeInOut" }}
                  className="glass-panel rounded-[3rem] p-10 md:p-14 border-primary/40 bg-white/40 shadow-none"
                >
                  <p className="text-xs uppercase tracking-[0.25em] text-primary/60 font-semibold mb-4">{dir.tagline}</p>
                  <p className="text-2xl md:text-3xl font-display text-foreground leading-snug mb-10">{dir.description}</p>
                  <ul className="space-y-3">
                    {dir.points.map((point, i) => (
                      <li key={i} className="flex items-center gap-3 text-foreground/80 text-base md:text-lg">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-10">
                    <Link href="/book">
                      <Button className="rounded-full px-8 h-12 text-sm bg-primary text-primary-foreground hover:shadow-lg hover:shadow-primary/30 transition-all duration-300">
                        Записаться <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Biography and Principles Section */}
      <section className="py-20 relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="flex flex-col gap-16 items-start">
            {/* Biography Block */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-8 w-full"
            >
              <h2 className="text-sm uppercase tracking-[0.3em] text-primary font-medium opacity-70">Обо мне</h2>
              <div className="prose prose-lg text-foreground font-light leading-relaxed">
                <p className="text-2xl md:text-3xl font-display text-foreground leading-snug">Я соединяю бережный психологический подход с четким пониманием того, как устроен современный мир и бизнес. Мы исследуем вашу личную историю, чтобы понять, как она отражается на ваших успехах, отношениях и качестве жизни сегодня.</p>
                <div className="space-y-6 mt-12">
                  <div className="glass-panel p-8 md:p-10 rounded-[3rem] border-primary/40 bg-white/40 shadow-none">
                    <h4 className="text-xs uppercase tracking-[0.2em] text-primary/60 mb-6 font-semibold">Почему мой опыт работает на вас?</h4>
                    <div className="space-y-8">
                      <p className="text-xl md:text-2xl font-display leading-relaxed text-foreground">
                        <strong className="text-primary block text-xs uppercase tracking-widest mb-2 font-bold opacity-80">Кризисный психолог</strong>
                        Я знаю, как работать с «острыми» состояниями: потерей смыслов, разводами, выгоранием и травмами. Я помогаю не просто выжить в шторм, а выйти из него обновленным.
                      </p>
                      <p className="text-xl md:text-2xl font-display leading-relaxed text-foreground">
                        <strong className="text-primary block text-xs uppercase tracking-widest mb-2 font-bold opacity-80">Бизнес-психолог</strong>
                        Я понимаю специфику высокого темпа жизни, цену ошибки и груз ответственности руководителя. Я помогаю справляться с трудоголизмом и финансовыми блоками, не теряя человечности.
                      </p>
                      <p className="text-xl md:text-2xl font-display leading-relaxed text-foreground">
                        <strong className="text-primary block text-xs uppercase tracking-widest mb-2 font-bold opacity-80">Практик интегративного подхода</strong>
                        Я не верю, что один метод подходит всем. В моем арсенале десятки техник. Это значит, что для работы с «страхом темноты» и для «увеличения дохода в бизнесе» мы выберем разные, но максимально эффективные для вас инструменты.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Principles Block */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-12 w-full"
            >
              <h2 className="text-sm uppercase tracking-[0.3em] text-primary font-medium opacity-70">Мои принципы</h2>
              <div className="grid gap-8">
                {[
                  {
                    title: "Конфиденциальность и безопасность",
                    desc: "Ваша история остается только между нами."
                  },
                  {
                    title: "Отсутствие оценки",
                    desc: "Вы можете прийти с любым чувством — виной, стыдом или злостью. Здесь вас поймут, а не осудят."
                  },
                  {
                    title: "Фокус на ресурсе",
                    desc: "Мы не будем годами «копаться в прошлом». Моя цель — чтобы вы как можно быстрее почувствовали в себе силы действовать самостоятельно."
                  }
                ].map((principle, i) => (
                  <div key={i} className="glass-panel p-8 md:p-10 rounded-[3rem] border-primary/30 bg-white/40 hover:border-primary/50 transition-all duration-500 shadow-none group">
                    <h3 className="text-xs uppercase tracking-[0.2em] mb-4 text-primary/60 font-semibold">{principle.title}</h3>
                    <p className="text-2xl md:text-3xl font-display text-foreground leading-snug group-hover:text-primary transition-colors">{principle.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      {/* CTA Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="glass-panel rounded-[3rem] p-16 md:p-20 text-center relative overflow-hidden border-primary/40">
            {/* Оранжевое свечение как на референсе снизу */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-primary/20 blur-[120px] rounded-full translate-y-1/2 z-0" />
            
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-4xl md:text-6xl font-display font-medium mb-8 text-balance text-foreground">Готовы сделать первый шаг?</h2>
              <p className="text-foreground/80 text-xl mb-12 text-balance font-light">
                Первый шаг к изменениям — самый важный. Я поддержу вас на этом пути.
              </p>
              <Link href="/book">
                <Button size="lg" className="rounded-full bg-primary text-primary-foreground hover:scale-105 px-12 h-16 text-lg font-semibold shadow-2xl transition-all duration-500">
                  Записаться на сессию <ArrowRight className="ml-3 w-6 h-6" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
