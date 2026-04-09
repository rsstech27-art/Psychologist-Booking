import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Brain, Heart, Shield, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import heroImage from "@assets/photo_6020685512471328511_x_1772012520524.jpeg";
import avatarImg from "@assets/photo_5258190085696459896_y_1772021882350.jpg";

const coachingRequests = [
  { tag: "Операционка", text: "«Застрял в текучке — нет времени на стратегию и развитие»." },
  { tag: "Команда", text: "«Всё держится на мне, команда не берет ответственность»." },
  { tag: "Потолок", text: "«Достиг многого, но не вижу, куда расти дальше»." },
  { tag: "Выгорание", text: "«Постоянно тушу пожары. Успехи есть, а радости и драйва — нет»." },
  { tag: "Опора", text: "«Ищу внутренний ресурс, чтобы принимать решения не из усталости»." },
];

const coachingResults = [
  { title: "Ясность", desc: "Прозрачность в принятии решений и спокойствие при любом масштабе задач." },
  { title: "Контроль", desc: "Ощущение управления ситуацией, а не следования за обстоятельствами." },
  { title: "Автономия", desc: "Команда, которая работает сама и достигает целей без микроменеджмента." },
  { title: "Рост", desc: "Переход от выживания к ресурсному состоянию и масштабированию бизнеса." },
];

const psychologyPoints = [
  "Тревога, панические атаки, фобии",
  "Отношения и созависимость",
  "Горе, потеря, развод",
  "Выгорание и потеря смысла",
  "Травмы и сложный опыт",
  "Самооценка и внутренний критик",
];

export default function Home() {
  const [activeDir, setActiveDir] = useState<"psychology" | "coaching">("psychology");

  return (
    <div className="min-h-screen flex flex-col w-full overflow-hidden bg-background">
      {/* Hero Section */}
      <section className="relative pt-24 pb-4 md:pb-8 lg:pt-28 lg:pb-10 overflow-hidden">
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
                <div className="flex flex-col text-center md:text-left">
                  <h1 className="text-4xl md:text-5xl lg:text-7xl xl:text-8xl font-display font-medium text-foreground leading-[1.1] text-balance mb-6">
                    Марина Ковалевская
                  </h1>
                  <p className="text-lg md:text-xl lg:text-2xl text-muted-foreground leading-relaxed max-w-2xl text-balance font-light">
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
                  <Button size="lg" variant="outline" className="rounded-full px-10 text-base h-16 border-2 border-primary/60 hover:border-primary hover:bg-primary/10 w-full sm:w-auto transition-all text-foreground">
                    Услуги и стоимость
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      {/* Directions Section */}
      <section className="pt-2 pb-4 md:pt-4 md:pb-8 relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-10"
          >
            <div className="flex flex-col items-center gap-6">
              <h2 className="text-sm uppercase tracking-[0.3em] text-primary font-medium opacity-70">Направления работы</h2>
              {/* Toggle tabs */}
              <div className="flex gap-3">
                {(["psychology", "coaching"] as const).map((key) => (
                  <button
                    key={key}
                    onClick={() => setActiveDir(key)}
                    data-testid={`direction-tab-${key}`}
                    className={`px-10 py-3 rounded-full text-sm font-semibold tracking-wide transition-all duration-300 border-2 ${
                      activeDir === key
                        ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/30"
                        : "bg-transparent text-foreground border-primary/30 hover:border-primary/60"
                    }`}
                  >
                    {key === "psychology" ? "Психология" : "Коучинг"}
                  </button>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="relative">
              <AnimatePresence mode="wait">

                {/* === PSYCHOLOGY === */}
                {activeDir === "psychology" && (
                  <motion.div
                    key="psychology"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.35, ease: "easeInOut" }}
                    className="glass-panel rounded-[2rem] md:rounded-[3rem] p-6 md:p-16 border-primary/40 bg-white/40 shadow-none"
                  >
                    <p className="text-xs uppercase tracking-[0.25em] text-primary/60 font-semibold mb-4">Личная работа — в глубину</p>
                    <p className="text-xl md:text-3xl font-display text-foreground leading-snug mb-8 max-w-3xl">
                      Индивидуальная психотерапия помогает разобраться с тревогой, страхами, отношениями, потерями и жизненными кризисами. Мы работаем с корнями — не с симптомами.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-10">
                      {psychologyPoints.map((point, i) => (
                        <div key={i} className="flex items-center gap-3 bg-white/50 rounded-2xl px-5 py-4 border border-primary/20">
                          <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                          <span className="text-foreground/80 text-sm md:text-base">{point}</span>
                        </div>
                      ))}
                    </div>
                    <Link href="/book">
                      <Button className="rounded-full px-8 h-12 text-sm bg-primary text-primary-foreground hover:shadow-lg hover:shadow-primary/30 transition-all duration-300">
                        Записаться <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </Link>
                  </motion.div>
                )}

                {/* === COACHING === */}
                {activeDir === "coaching" && (
                  <motion.div
                    key="coaching"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.35, ease: "easeInOut" }}
                    className="space-y-6"
                  >
                    {/* Block 1: Header */}
                    <div className="glass-panel rounded-[2rem] md:rounded-[3rem] p-6 md:p-16 border-primary/40 bg-white/40 shadow-none">
                      <p className="text-xs uppercase tracking-[0.25em] text-primary/60 font-semibold mb-4">13+ лет опыта в HR</p>
                      <h3 className="text-2xl md:text-4xl font-display text-foreground leading-snug mb-4">
                        Коучинг для тех, кто принимает решения.
                      </h3>
                      <p className="text-base md:text-xl text-foreground/70 font-light leading-relaxed">
                        Помогаю лидерам сохранять устойчивость и находить сильные решения в условиях неопределенности.
                      </p>
                    </div>

                    {/* Block 2: Who I work with */}
                    <div className="glass-panel rounded-[2rem] md:rounded-[3rem] p-6 md:p-16 border-primary/40 bg-white/40 shadow-none">
                      <p className="text-xs uppercase tracking-[0.25em] text-primary/60 font-semibold mb-4">С кем я работаю</p>
                      <h3 className="text-xl md:text-3xl font-display text-foreground leading-snug mb-4">
                        Ваша роль — управлять. Моя — поддерживать.
                      </h3>
                      <p className="text-base md:text-lg text-foreground/70 font-light leading-relaxed">
                        Я работаю с руководителями — от начинающих до ТОП-лидеров. С теми, кто несет ответственность за результат и часто остается с этой ответственностью один на один.
                      </p>
                    </div>

                    {/* Block 3: Typical requests */}
                    <div className="glass-panel rounded-[2rem] md:rounded-[3rem] p-6 md:p-16 border-primary/40 bg-white/40 shadow-none">
                      <p className="text-xs uppercase tracking-[0.25em] text-primary/60 font-semibold mb-6">Типичные запросы</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
                        {coachingRequests.map((req, i) => (
                          <div key={i} className="bg-white/60 border border-primary/20 rounded-2xl p-4 md:p-5 space-y-2 hover:border-primary/50 transition-colors duration-300">
                            <span className="text-xs uppercase tracking-widest text-primary font-bold opacity-80">{req.tag}</span>
                            <p className="text-sm text-foreground/75 leading-relaxed">{req.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Block 4: Results */}
                    <div className="glass-panel rounded-[2rem] md:rounded-[3rem] p-6 md:p-16 border-primary/40 bg-white/40 shadow-none">
                      <p className="text-xs uppercase tracking-[0.25em] text-primary/60 font-semibold mb-6">Что изменится после нашей работы</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6 mb-8 md:mb-10">
                        {coachingResults.map((res, i) => (
                          <div key={i} className="flex gap-4 items-start">
                            <span className="text-primary font-display text-3xl font-medium leading-none mt-1 opacity-40 select-none">0{i + 1}</span>
                            <div>
                              <h4 className="text-lg font-display font-semibold text-foreground mb-1">{res.title}</h4>
                              <p className="text-sm text-foreground/65 leading-relaxed">{res.desc}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <Link href="/book">
                        <Button className="rounded-full px-8 h-12 text-sm bg-primary text-primary-foreground hover:shadow-lg hover:shadow-primary/30 transition-all duration-300">
                          Записаться <ArrowRight className="ml-2 w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Biography and Principles Section */}
      <section className="pt-4 pb-10 md:pt-8 md:pb-20 relative">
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
                  <div className="glass-panel p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border-primary/40 bg-white/40 shadow-none">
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
              className="space-y-6 md:space-y-12 w-full"
            >
              <h2 className="text-sm uppercase tracking-[0.3em] text-primary font-medium opacity-70">Мои принципы</h2>
              <div className="grid gap-4 md:gap-8">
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
                  <div key={i} className="glass-panel p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border-primary/30 bg-white/40 hover:border-primary/50 transition-all duration-500 shadow-none group">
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
      <section className="py-10 md:py-20 relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="glass-panel rounded-[2rem] md:rounded-[3rem] p-8 md:p-20 text-center relative overflow-hidden border-primary/40">
            {/* Оранжевое свечение как на референсе снизу */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-primary/20 blur-[120px] rounded-full translate-y-1/2 z-0" />
            
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-4xl md:text-6xl font-display font-medium mb-8 text-balance text-foreground">Готовы сделать первый шаг?</h2>
              <p className="text-foreground/80 text-xl mb-12 text-balance font-light">
                Первый шаг к изменениям — самый важный. Я поддержу вас на этом пути.
              </p>
              <Link href="/book" className="block w-full sm:w-auto">
                <Button size="lg" className="rounded-full bg-primary text-primary-foreground hover:scale-105 px-12 h-16 text-lg font-semibold shadow-2xl transition-all duration-500 w-full sm:w-auto">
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
