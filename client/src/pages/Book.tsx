import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, parseISO, set } from "date-fns";
import { ru } from "date-fns/locale";
import { CalendarIcon, Loader2, CheckCircle2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Card } from "@/components/ui/card";

import { useServices } from "@/hooks/use-services";
import { useCreateBooking } from "@/hooks/use-bookings";
import { api } from "@shared/routes";

const bookingFormSchema = z.object({
  name: z.string().min(2, "Имя должно содержать минимум 2 символа"),
  email: z.string().email("Введите корректный email"),
  phone: z.string().min(10, "Введите корректный номер телефона"),
  serviceId: z.coerce.number().min(1, "Выберите услугу"),
  date: z.date({
    required_error: "Выберите дату приема.",
  }),
  time: z.string().min(1, "Выберите время приема"),
  message: z.string().optional(),
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

export default function Book() {
  const [_, setLocation] = useLocation();
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const initialServiceId = searchParams.get("service");

  const [isSuccess, setIsSuccess] = useState(false);

  const { data: services, isLoading: isLoadingServices } = useServices();
  const { mutate: createBooking, isPending } = useCreateBooking();

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      serviceId: initialServiceId ? parseInt(initialServiceId) : undefined,
      time: "",
      message: "",
    },
  });

  const selectedDate = form.watch("date");

  const { data: availableSlots, isLoading: isLoadingSlots } = useQuery({
    queryKey: ["/api/bookings/available", selectedDate?.toISOString().split('T')[0]],
    queryFn: async () => {
      if (!selectedDate) return [];
      const res = await fetch(`/api/bookings/available?date=${selectedDate.toISOString().split('T')[0]}`);
      if (!res.ok) throw new Error("Failed to fetch slots");
      return res.json() as Promise<string[]>;
    },
    enabled: !!selectedDate,
  });

  function onSubmit(data: BookingFormValues) {
    const [hours, minutes] = data.time.split(":").map(Number);
    const bookingDateTime = set(data.date, { hours, minutes, seconds: 0, milliseconds: 0 });

    const apiData = {
      ...data,
      date: bookingDateTime.toISOString(),
      message: data.message || null,
    };

    createBooking(apiData as any, {
      onSuccess: () => {
        setIsSuccess(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  if (isSuccess) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-12 text-center rounded-[3rem] glass-panel border-primary/20 animate-fade-in-up">
          <div className="w-24 h-24 bg-primary/20 text-primary rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-primary/20">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h2 className="text-4xl font-display font-semibold mb-6 text-foreground">Заявка принята</h2>
          <p className="text-muted-foreground mb-10 text-lg font-light leading-relaxed">
            Спасибо за доверие. Я рассмотрю вашу заявку и свяжусь с вами в течение 24 часов для подтверждения времени.
          </p>
          <Button 
            className="w-full rounded-2xl h-16 text-lg bg-primary text-primary-foreground hover:scale-105 transition-transform"
            onClick={() => setLocation("/")}
          >
            Вернуться на главную
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-24 pb-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        
        <div className="text-center mb-16 animate-fade-in-up">
          <h1 className="text-5xl font-display font-semibold mb-6">Записаться на прием</h1>
          <p className="text-muted-foreground text-xl font-light text-balance leading-relaxed">
            Заполните форму ниже. Система автоматически предложит свободные временные слоты.
          </p>
        </div>

        <Card className="p-8 md:p-16 rounded-[3rem] glass-panel border-white/10 animate-fade-in-up stagger-1">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
              
              <div className="grid md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground text-sm uppercase tracking-widest opacity-70">Полное имя</FormLabel>
                      <FormControl>
                        <Input placeholder="Иван Иванов" className="rounded-2xl h-14 bg-white/5 border-white/10 focus:border-primary/50 text-lg" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground text-sm uppercase tracking-widest opacity-70">Телефон</FormLabel>
                      <FormControl>
                        <Input placeholder="+7 (999) 000-00-00" type="tel" className="rounded-2xl h-14 bg-white/5 border-white/10 focus:border-primary/50 text-lg" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground text-sm uppercase tracking-widest opacity-70">Электронная почта</FormLabel>
                    <FormControl>
                      <Input placeholder="ivan@example.com" type="email" className="rounded-2xl h-14 bg-white/5 border-white/10 focus:border-primary/50 text-lg" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="serviceId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground text-sm uppercase tracking-widest opacity-70">Вид консультации</FormLabel>
                      <Select 
                        onValueChange={(val) => field.onChange(parseInt(val))} 
                        defaultValue={field.value?.toString()}
                        disabled={isLoadingServices}
                      >
                        <FormControl>
                          <SelectTrigger className="rounded-2xl h-14 bg-white/5 border-white/10 focus:border-primary/50 text-lg">
                            <SelectValue placeholder={isLoadingServices ? "Загрузка..." : "Выберите услугу"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-2xl glass-panel border-white/20">
                          {services?.map((s) => (
                            <SelectItem key={s.id} value={s.id.toString()} className="hover:bg-primary/20 cursor-pointer">
                              {s.name} — {s.price} ₽
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col justify-end">
                      <FormLabel className="text-foreground text-sm uppercase tracking-widest opacity-70 mb-3">Желаемая дата</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full rounded-2xl h-14 pl-4 text-left font-light text-lg bg-white/5 border-white/10 focus:border-primary/50",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP", { locale: ru })
                              ) : (
                                <span>Выберите день</span>
                              )}
                              <CalendarIcon className="ml-auto h-5 w-5 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 rounded-3xl glass-panel border-white/20" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={(date) => {
                              field.onChange(date);
                              form.setValue("time", ""); // Reset time when date changes
                            }}
                            disabled={(date) =>
                              date < new Date() || date < new Date("1900-01-01")
                            }
                            initialFocus
                            locale={ru}
                            className="rounded-3xl p-4"
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {selectedDate && (
                <FormField
                  control={form.control}
                  name="time"
                  render={({ field }) => (
                    <FormItem className="animate-fade-in-up">
                      <FormLabel className="text-foreground text-sm uppercase tracking-widest opacity-70">Доступное время</FormLabel>
                      {isLoadingSlots ? (
                        <div className="flex items-center gap-2 text-muted-foreground mt-2">
                          <Loader2 className="h-4 w-4 animate-spin" /> Загрузка слотов...
                        </div>
                      ) : availableSlots && availableSlots.length > 0 ? (
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 mt-4">
                          {availableSlots.map((slot) => (
                            <Button
                              key={slot}
                              type="button"
                              variant={field.value === slot ? "default" : "outline"}
                              className={cn(
                                "rounded-xl h-12 font-medium transition-all",
                                field.value === slot ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30" : "bg-white/5 border-white/10 hover:border-primary/50"
                              )}
                              onClick={() => field.onChange(slot)}
                            >
                              <Clock className="w-4 h-4 mr-2 opacity-50" />
                              {slot}
                            </Button>
                          ))}
                        </div>
                      ) : (
                        <p className="text-destructive mt-2 font-light">На выбранную дату нет доступных слотов для записи.</p>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground text-sm uppercase tracking-widest opacity-70">Краткое описание запроса</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Опишите вкратце, что вас беспокоит..." 
                        className="rounded-2xl min-h-[150px] resize-none bg-white/5 border-white/10 focus:border-primary/50 text-lg font-light" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full h-16 rounded-2xl text-lg bg-primary text-primary-foreground shadow-2xl shadow-primary/30 hover:scale-[1.02] transition-all duration-500"
                disabled={isPending}
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-3 h-6 w-6 animate-spin" />
                    Отправка...
                  </>
                ) : (
                  "Записаться на сессию"
                )}
              </Button>
            </form>
          </Form>
        </Card>
      </div>
    </div>
  );
}
