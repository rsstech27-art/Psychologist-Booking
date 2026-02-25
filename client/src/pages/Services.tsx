import { useServices } from "@/hooks/use-services";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, DollarSign, ArrowRight, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function Services() {
  const { data: services, isLoading, error } = useServices();

  return (
    <div className="min-h-screen bg-background pt-12 pb-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="max-w-3xl mx-auto text-center mb-16 animate-fade-in-up">
          <h1 className="text-4xl md:text-5xl font-display font-semibold mb-6 text-foreground">Services & Fees</h1>
          <p className="text-lg text-muted-foreground text-balance">
            Transparent pricing for professional psychological care. Choose the format that best fits your current needs and lifestyle.
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="bg-destructive/10 text-destructive p-6 rounded-2xl text-center max-w-xl mx-auto border border-destructive/20">
            <p>Failed to load services. Please try again later.</p>
          </div>
        ) : !services?.length ? (
          <div className="text-center py-20 text-muted-foreground">
            No services currently available.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {services.map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="h-full flex flex-col bg-white border-border/50 shadow-lg shadow-primary/5 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 hover:-translate-y-1 rounded-3xl overflow-hidden">
                  <div className="h-2 w-full bg-gradient-to-r from-primary/60 to-primary" />
                  <CardHeader className="pt-8 pb-4 px-8">
                    <CardTitle className="text-2xl font-display">{service.name}</CardTitle>
                  </CardHeader>
                  
                  <CardContent className="flex-grow px-8">
                    <p className="text-muted-foreground leading-relaxed mb-8">
                      {service.description}
                    </p>
                    
                    <div className="space-y-3 bg-secondary/50 rounded-2xl p-4 border border-border/30">
                      <div className="flex items-center text-foreground font-medium">
                        <Clock className="w-5 h-5 mr-3 text-primary" />
                        {service.durationMinutes} Minutes
                      </div>
                      <div className="flex items-center text-foreground font-medium">
                        <DollarSign className="w-5 h-5 mr-3 text-primary" />
                        ${service.price} / Session
                      </div>
                    </div>
                  </CardContent>
                  
                  <CardFooter className="px-8 pb-8 pt-4">
                    <Link href={`/book?service=${service.id}`} className="w-full">
                      <Button className="w-full rounded-xl group bg-primary/10 text-primary hover:bg-primary hover:text-white border-0 transition-all duration-300">
                        Select Service
                        <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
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
