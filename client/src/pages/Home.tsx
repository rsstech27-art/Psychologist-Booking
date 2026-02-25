import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Brain, Heart, Shield, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import heroImage from "@assets/photo_6020685512471328511_x_1772012520524.jpeg";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col w-full overflow-hidden bg-background">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 lg:pt-36 lg:pb-40 overflow-hidden">
        {/* Фоновое изображение как на референсе */}
        <div className="absolute inset-0 z-0">
          <img 
            src={heroImage} 
            alt="Reference background" 
            className="w-full h-full object-cover opacity-30 grayscale blur-[2px]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
        </div>
        
        <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="max-w-4xl"
            >
              <span className="inline-block py-1 px-4 rounded-full bg-primary/20 text-primary font-medium text-xs mb-8 tracking-[0.2em] uppercase border border-primary/30">
                Дипломированный психолог
              </span>
              <h1 className="text-5xl lg:text-7xl xl:text-8xl font-display font-medium text-foreground leading-[1.1] mb-10 text-balance">
                Марина Ковалевская
              </h1>
              <p className="text-xl lg:text-2xl text-muted-foreground mb-12 leading-relaxed max-w-2xl mx-auto text-balance font-light">
                Профессиональная психологическая поддержка. Помощь в преодолении тревоги, стресса и поиске гармонии в жизни.
              </p>
              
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

      {/* Values/Approach Section */}
      <section className="py-32 relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-start mb-32">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              <h2 className="text-4xl md:text-5xl font-display font-semibold">Обо мне</h2>
              <div className="prose prose-invert prose-lg text-muted-foreground font-light leading-relaxed">
                <p>
                  Меня зовут Марина Ковалевская. Мой профессиональный путь построен на стыке двух миров: глубокой личной психологии и динамичного мира бизнеса. Это позволяет мне видеть вашу ситуацию объемно — и как личную историю, и как часть большой жизненной системы.
                </p>
                <div className="space-y-6 mt-10">
                  <div className="glass-panel p-8 rounded-3xl border-primary/20">
                    <h4 className="text-primary font-display text-xl mb-3">Почему мой опыт работает на вас?</h4>
                    <p className="mb-4">
                      <strong>Я — кризисный психолог.</strong> Я знаю, как работать с «острыми» состояниями: потерей смыслов, разводами, выгоранием и травмами. Я помогаю не просто выжить в шторм, а выйти из него обновленным.
                    </p>
                    <p className="mb-4">
                      <strong>Я — бизнес-психолог и корпоративный эксперт.</strong> Я понимаю специфику высокого темпа жизни, цену ошибки и груз ответственности руководителя. Я помогаю справляться с трудоголизмом и финансовыми блоками, не теряя человечности.
                    </p>
                    <p>
                      <strong>Я — практик интегративного подхода.</strong> Я не верю, что один метод подходит всем. В моем арсенале десятки техник. Это значит, что для работы с «страхом темноты» и для «увеличения дохода в бизнесе» мы выберем разные, но максимально эффективные для вас инструменты.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              <h2 className="text-4xl md:text-5xl font-display font-semibold">Мои принципы</h2>
              <div className="grid gap-6">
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
                  <div key={i} className="glass-panel p-8 rounded-3xl border-white/5 hover:border-primary/30 transition-colors">
                    <h3 className="text-xl font-display font-medium mb-3 text-primary">{principle.title}</h3>
                    <p className="text-muted-foreground font-light">{principle.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-4xl md:text-5xl font-display font-semibold mb-8">Мой подход к терапии</h2>
            <p className="text-muted-foreground text-xl font-light text-balance leading-relaxed">
              Терапия — это индивидуальный путь. Я использую научно обоснованные методы, создавая фундамент для глубоких и устойчивых изменений.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            {[
              {
                icon: Heart,
                title: "Эмпатия и поддержка",
                desc: "Безоценочное пространство, где ваши чувства принимаются и бережно исследуются."
              },
              {
                icon: Shield,
                title: "Конфиденциальность",
                desc: "Абсолютная анонимность и безопасность — основа нашего доверительного общения."
              },
              {
                icon: Brain,
                title: "Научный подход",
                desc: "Интеграция КПТ, АСТ и техник осознанности, доказавших свою эффективность."
              }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="glass-panel rounded-[2rem] p-10 hover:border-primary/50 transition-all duration-500 hover:-translate-y-2 group"
              >
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-8 border border-primary/20 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-display font-semibold mb-5">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed text-lg font-light">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="glass-panel rounded-[3rem] p-16 md:p-24 text-center relative overflow-hidden border-primary/20">
            {/* Оранжевое свечение как на референсе снизу */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-primary/20 blur-[120px] rounded-full translate-y-1/2 z-0" />
            
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-4xl md:text-6xl font-display font-medium mb-8 text-balance">Готовы сделать первый шаг?</h2>
              <p className="text-muted-foreground text-xl mb-12 text-balance font-light">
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
