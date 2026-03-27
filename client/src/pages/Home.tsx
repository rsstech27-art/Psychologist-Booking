import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Brain, Heart, Shield, Sparkles, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { usePosts } from "@/hooks/use-posts";
import heroImage from "@assets/photo_6020685512471328511_x_1772012520524.jpeg";
import avatarImg from "@assets/photo_5258190085696459896_y_1772021882350.jpg";

export default function Home() {
  const { data: posts } = usePosts();
  return (
    <div className="min-h-screen flex flex-col w-full overflow-hidden bg-background">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 lg:pt-36 lg:pb-40 overflow-hidden">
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
              
              <div className="flex flex-col md:flex-row items-center gap-12 mb-10">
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
      {/* Biography and Principles Section */}
      <section className="py-32 relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="flex flex-col gap-24 items-start">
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
                <div className="space-y-6 mt-16">
                  <div className="glass-panel p-8 md:p-12 rounded-[3rem] border-primary/10 bg-white/40 shadow-none">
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
                  <div key={i} className="glass-panel p-8 md:p-12 rounded-[3rem] border-primary/5 bg-white/40 hover:border-primary/20 transition-all duration-500 shadow-none group">
                    <h3 className="text-xs uppercase tracking-[0.2em] mb-4 text-primary/60 font-semibold">{principle.title}</h3>
                    <p className="text-2xl md:text-3xl font-display text-foreground leading-snug group-hover:text-primary transition-colors">{principle.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      {/* Blog Section */}
      <section className="py-32 relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-sm uppercase tracking-[0.3em] text-primary font-medium opacity-70 mb-4">Мой блог</h2>
            <h3 className="text-4xl md:text-5xl font-display font-medium text-foreground mb-6">Свежие статьи и мысли</h3>
            <p className="text-xl text-muted-foreground font-light max-w-2xl mx-auto">Полезные материалы для вашего ментального здоровья и развития</p>
          </motion.div>

          {posts && posts.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-10 mb-12">
              {posts.slice(0, 2).map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link href={`/blog/${post.id}`}>
                    <Card className="h-full flex flex-col glass-panel border-white/10 hover:border-primary/40 transition-all duration-500 rounded-[2.5rem] overflow-hidden group cursor-pointer">
                      <CardHeader className="pt-10 px-10">
                        <div className="flex items-center gap-3 text-xs uppercase tracking-widest text-primary mb-4 font-medium">
                          <Calendar className="w-3 h-3" /> 
                          <span>{format(new Date(post.createdAt), "d MMMM yyyy", { locale: ru })}</span>
                        </div>
                        <CardTitle className="text-2xl font-display group-hover:text-primary transition-colors leading-tight">
                          {post.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="px-10 pb-10 flex-grow">
                        <p className="text-muted-foreground font-light leading-relaxed line-clamp-3">
                          {post.excerpt}
                        </p>
                      </CardContent>
                      <div className="px-10 pb-10">
                        <div className="text-primary font-medium group-hover:translate-x-1 transition-transform inline-flex items-center gap-2">
                          Читать далее <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 glass-panel rounded-[2.5rem] border-white/5 border-dashed border-2">
              <p className="text-muted-foreground text-lg font-light">Статьи появятся вскоре...</p>
            </div>
          )}

          {posts && posts.length > 0 && (
            <div className="text-center">
              <Link href="/blog">
                <Button size="lg" variant="outline" className="rounded-full h-14 px-10 border-white/20 hover:bg-white/5 text-base font-semibold">
                  Все статьи в блоге <ArrowRight className="ml-3 w-5 h-5" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="glass-panel rounded-[3rem] p-16 md:p-24 text-center relative overflow-hidden border-primary/20">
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
