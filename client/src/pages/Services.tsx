import { useServices } from "@/hooks/use-services";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, Wallet, ArrowRight, Loader2, ChevronLeft } from "lucide-react";
import { motion } from "framer-motion";

export default function Services() {
  const { data: services, isLoading, error } = useServices();

  return (
    <div className="min-h-screen bg-background pt-24 pb-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <Link href="/">
          <Button variant="ghost" className="mb-6 -ml-2 rounded-xl hover:bg-primary/10 text-foreground/60 hover:text-primary">
            <ChevronLeft className="mr-1 w-4 h-4" /> На главную
          </Button>
        </Link>
        <div className="max-w-3xl mx-auto text-center mb-20 animate-fade-in-up">
          <h1 className="text-5xl md:text-6xl font-display font-semibold mb-8 text-foreground">Услуги и стоимость</h1>
          <p className="text-xl text-muted-foreground font-light text-balance leading-relaxed">
            Прозрачные условия и профессиональный подход. Выберите подходящий формат консультации.
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="glass-panel text-destructive p-8 rounded-[2rem] text-center max-w-xl mx-auto border-destructive/20">
            <p>Ошибка загрузки услуг. Пожалуйста, попробуйте позже.</p>
          </div>
        ) : !services?.length ? (
          <div className="text-center py-20 text-muted-foreground font-light text-xl">
            Услуги временно недоступны.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10 max-w-7xl mx-auto">
            {services.map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.15 }}
              >
                <Card className="h-full flex flex-col glass-panel border-white/10 hover:border-primary/40 transition-all duration-500 hover:-translate-y-2 rounded-[2.5rem] overflow-hidden group">
                  <CardHeader className="pt-10 pb-6 px-10">
                    <CardTitle className="text-3xl font-display group-hover:text-primary transition-colors">{service.name}</CardTitle>
                  </CardHeader>
                  
                  <CardContent className="flex-grow px-10">
                    <p className="text-muted-foreground text-lg font-light leading-relaxed mb-10">
                      {service.description}
                    </p>
                    
                    <div className="space-y-4 bg-white/5 rounded-3xl p-6 border border-white/5">
                      <div className="flex items-center text-foreground font-light text-lg">
                        <Clock className="w-6 h-6 mr-4 text-primary" />
                        {service.durationMinutes} минут
                      </div>
                      <div className="flex items-center text-foreground font-medium text-2xl">
                        <Wallet className="w-6 h-6 mr-4 text-primary" />
                        {service.price} ₽
                      </div>
                    </div>
                  </CardContent>
                  
                  <CardFooter className="px-10 pb-10 pt-6">
                    <Link href={`/book?service=${service.id}`} className="w-full">
                      <Button className="w-full rounded-2xl h-16 text-lg group bg-primary text-primary-foreground hover:scale-[1.02] transition-all duration-300">
                        Выбрать
                        <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
