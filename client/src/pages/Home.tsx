import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Brain, Heart, Shield, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col w-full overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 lg:pt-36 lg:pb-40 overflow-hidden">
        {/* Abstract organic background shapes */}
        <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-[800px] h-[800px] bg-primary/10 rounded-full blur-3xl opacity-50 z-0" />
        <div className="absolute bottom-0 left-0 translate-y-1/4 -translate-x-1/4 w-[600px] h-[600px] bg-secondary rounded-full blur-3xl opacity-70 z-0" />
        
        <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="max-w-2xl"
            >
              <span className="inline-block py-1 px-3 rounded-full bg-primary/10 text-primary font-medium text-sm mb-6 border border-primary/20">
                Licensed Clinical Psychologist
              </span>
              <h1 className="text-5xl lg:text-6xl xl:text-7xl font-display font-medium text-foreground leading-[1.1] mb-8 text-balance">
                A safe space for your <span className="text-primary italic">mind</span> to heal and grow.
              </h1>
              <p className="text-lg lg:text-xl text-muted-foreground mb-10 leading-relaxed max-w-xl text-balance">
                Professional psychological support tailored to your unique journey. Overcome anxiety, manage stress, and build a more meaningful life.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/book">
                  <Button size="lg" className="rounded-full px-8 text-base h-14 shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 hover:-translate-y-1 w-full sm:w-auto">
                    Schedule a Consultation
                  </Button>
                </Link>
                <Link href="/services">
                  <Button size="lg" variant="outline" className="rounded-full px-8 text-base h-14 bg-white/50 backdrop-blur border-border hover:bg-white w-full sm:w-auto transition-all">
                    Explore Services
                  </Button>
                </Link>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="relative"
            >
              <div className="relative aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl shadow-foreground/5">
                {/* landing page hero calm therapy interior room */}
                <img 
                  src="https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?q=80&w=2000&auto=format&fit=crop" 
                  alt="Calm therapy interior" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
              
              {/* Floating detail card */}
              <div className="absolute -bottom-8 -left-8 bg-white p-6 rounded-2xl shadow-xl shadow-foreground/5 border border-border/50 max-w-xs animate-fade-in-up stagger-3 hidden md:block">
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-display font-semibold text-foreground">15+ Years</h4>
                    <p className="text-sm text-muted-foreground">Clinical Experience</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values/Approach Section */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 animate-fade-in-up">
            <h2 className="text-3xl md:text-4xl font-display font-semibold mb-6">My Approach to Therapy</h2>
            <p className="text-muted-foreground text-lg text-balance">
              Therapy is not a one-size-fits-all process. I utilize evidence-based practices tailored specifically to your needs, fostering resilience and deep, lasting change.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Heart,
                title: "Compassionate Care",
                desc: "A non-judgmental environment where your feelings are validated and deeply understood."
              },
              {
                icon: Shield,
                title: "Safe & Confidential",
                desc: "Absolute privacy is maintained, creating a secure foundation for honest exploration."
              },
              {
                icon: Brain,
                title: "Evidence-Based",
                desc: "Integrating CBT, ACT, and mindfulness techniques scientifically proven to yield results."
              }
            ].map((feature, i) => (
              <div key={i} className={`bg-background rounded-3xl p-8 border border-border/50 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-fade-in-up stagger-${i+1}`}>
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm mb-6 border border-border/50">
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-display font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden bg-primary/5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="bg-primary rounded-[2.5rem] p-12 md:p-20 text-center text-primary-foreground relative overflow-hidden shadow-2xl shadow-primary/20">
            {/* Decorative background elements inside CTA */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
            
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-5xl font-display font-medium mb-6 text-balance">Ready to take the first step?</h2>
              <p className="text-primary-foreground/80 text-lg mb-10 text-balance">
                Whether you're dealing with immediate crisis or seeking long-term personal growth, reaching out is the most important step.
              </p>
              <Link href="/book">
                <Button size="lg" className="rounded-full bg-white text-primary hover:bg-white/90 px-8 h-14 text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5">
                  Book Your First Session <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
