import { useState } from "react";
import { useLocation, useSearch } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { CalendarIcon, Loader2, CheckCircle2, Clock, MapPin, Globe, ChevronLeft } from "lucide-react";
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
  FormDescription,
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

import { useServices } from "@/hooks/use-services";
import { useCreateBooking } from "@/hooks/use-bookings";

const bookingFormSchema = z.object({
  name: z.string().min(2, "Имя должно содержать минимум 2 символа"),
  phone: z.string().min(10, "Введите корректный номер телефона"),
  email: z.string().email("Введите корректный email").optional().or(z.literal("")),
  serviceId: z.coerce.number({ invalid_type_error: "Выберите услугу" }).min(1, "Выберите услугу"),
  sessionType: z.enum(["online", "offline"], {
    required_error: "Выберите тип сессии",
  }),
  date: z.date({
    required_error: "Выберите дату приема.",
  }),
  time: z.string().min(1, "Выберите время приема"),
  message: z.string().optional(),
  consent: z.boolean().refine(val => val === true, {
    message: "Необходимо согласие на обработку персональных данных",
  }),
  marketingConsent: z.boolean().optional(),
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

export default function Book() {
  const [_, setLocation] = useLocation();
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const initialServiceId = searchParams.get("service");

  const [isSuccess, setIsSuccess] = useState(false);

  const { data: services, isLoading: isLoadingServices } = useServices();
  const { data: settings } = useQuery({
    queryKey: ["/api/settings"],
  });
  const { mutate: createBooking, isPending } = useCreateBooking();

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      serviceId: initialServiceId ? parseInt(initialServiceId) : undefined,
      sessionType: "online",
      time: "",
      message: "",
      consent: false,
      marketingConsent: false,
    },
  });

  const selectedDate = form.watch("date");
  const selectedServiceId = form.watch("serviceId");
  const selectedService = services?.find(s => s.id === selectedServiceId);

  const selectedDateStr = selectedDate
    ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Vladivostok" }).format(selectedDate)
    : undefined;

  const { data: availableSlots, isLoading: isLoadingSlots } = useQuery({
    queryKey: ["/api/bookings/available", selectedDateStr],
    queryFn: async () => {
      if (!selectedDateStr) return [];
      const res = await fetch(`/api/bookings/available?date=${selectedDateStr}`);
      if (!res.ok) throw new Error("Failed to fetch slots");
      return res.json() as Promise<string[]>;
    },
    enabled: !!selectedDate,
  });

  function onSubmit(data: BookingFormValues) {
    // Format the selected date as YYYY-MM-DD in Vladivostok TZ, then attach the
    // chosen slot time with an explicit +10:00 offset so the resulting UTC timestamp
    // is always correct regardless of the browser's local timezone.
    const dateStrVlad = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Vladivostok" }).format(data.date);
    const bookingDateTime = new Date(`${dateStrVlad}T${data.time}:00+10:00`);

    const apiData = {
      name: data.name,
      phone: data.phone,
      email: data.email || null,
      serviceId: data.serviceId,
      sessionType: data.sessionType,
      date: bookingDateTime,
      message: data.message || null,
      consent: data.consent,
      marketingConsent: data.marketingConsent ?? false,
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
        <Card className="max-w-lg w-full p-12 text-center rounded-[3rem] glass-panel border-primary/20 animate-fade-in-up">
          <div className="w-24 h-24 bg-primary/20 text-primary rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-primary/20">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h2 className="text-4xl font-display font-semibold mb-4 text-foreground">Спасибо, что решились</h2>
          <p className="text-primary/80 font-medium mb-6 text-base tracking-wide uppercase text-sm">Ваша заявка принята</p>
          <p className="text-muted-foreground mb-4 text-lg font-light leading-relaxed">
            Это важный шаг — и я рада, что вы его сделали. 
          </p>
          <p className="text-muted-foreground mb-10 text-lg font-light leading-relaxed">
            Я лично рассмотрю вашу заявку и свяжусь с вами в течение 24 часов, чтобы подтвердить время и ответить на любые вопросы.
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
        <Button variant="ghost" onClick={() => window.history.back()} className="mb-6 -ml-2 rounded-xl hover:bg-primary/10 text-foreground/60 hover:text-primary">
          <ChevronLeft className="mr-1 w-4 h-4" /> Назад
        </Button>
        <div className="text-center mb-6 animate-fade-in-up">
          <h1 className="text-5xl font-display font-semibold mb-6">Записаться на прием</h1>
          <p className="text-muted-foreground text-xl font-light text-balance leading-relaxed">
            Заполните форму ниже. Мы подберем удобный формат и время для встречи.
          </p>
        </div>

        <Card className="p-8 md:p-16 rounded-[3rem] glass-panel border-orange-900/40 animate-fade-in-up stagger-1">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              <div className="grid md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="text-foreground text-sm uppercase tracking-widest opacity-70 mb-3">Желаемая дата</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full rounded-2xl h-14 pl-4 text-left font-light text-lg bg-white/5 border-2 border-orange-900/40 focus:border-primary/50",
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
                        <PopoverContent className="w-auto p-0 rounded-3xl glass-panel border-orange-900/40" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={(date) => {
                              field.onChange(date);
                              form.setValue("time", "");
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

                {selectedDate && (
                  <FormField
                    control={form.control}
                    name="time"
                    render={({ field }) => (
                      <FormItem className="flex flex-col animate-fade-in-up">
                        <FormLabel className="text-foreground text-sm uppercase tracking-widest opacity-70 mb-3 block">Доступное время</FormLabel>
                        {isLoadingSlots ? (
                          <div className="flex items-center gap-2 text-muted-foreground h-14">
                            <Loader2 className="h-4 w-4 animate-spin" /> Загрузка...
                          </div>
                        ) : availableSlots && availableSlots.length > 0 ? (
                          <div className="grid grid-cols-2 gap-2">
                            {availableSlots.slice(0, 4).map((slot) => (
                              <Button
                                key={slot}
                                type="button"
                                variant={field.value === slot ? "default" : "outline"}
                                className={cn(
                                  "rounded-xl h-12 font-medium transition-all text-sm",
                                  field.value === slot ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30" : "bg-white/5 border-orange-900/40 hover:border-primary/50"
                                )}
                                onClick={() => field.onChange(slot)}
                              >
                                {slot}
                              </Button>
                            ))}
                            {availableSlots.length > 4 && (
                              <Select onValueChange={field.onChange} value={availableSlots.includes(field.value) && availableSlots.indexOf(field.value) >= 4 ? field.value : ""}>
                                <SelectTrigger className="rounded-xl h-12 bg-white/5 border-orange-900/40 col-span-2">
                                  <SelectValue placeholder="Еще..." />
                                </SelectTrigger>
                                <SelectContent className="glass-panel border-orange-900/40">
                                  {availableSlots.slice(4).map((slot) => (
                                    <SelectItem key={slot} value={slot}>{slot}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          </div>
                        ) : (
                          <p className="text-destructive text-sm font-light h-14 flex items-center">Нет свободных слотов.</p>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-8">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-foreground text-sm uppercase tracking-widest opacity-70">Полное имя</FormLabel>
                        <FormControl>
                          <Input data-testid="input-name" placeholder="Иван Иванов" className="rounded-2xl h-14 bg-white/5 border-2 border-orange-900/40 focus:border-primary/50 text-lg" {...field} />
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
                          <Input data-testid="input-phone" placeholder="+7 (999) 000-00-00" type="tel" className="rounded-2xl h-14 bg-white/5 border-2 border-orange-900/40 focus:border-primary/50 text-lg" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-foreground text-sm uppercase tracking-widest opacity-70">Email (необязательно)</FormLabel>
                        <FormControl>
                          <Input data-testid="input-email" placeholder="ivan@example.com" type="email" className="rounded-2xl h-14 bg-white/5 border-2 border-orange-900/40 focus:border-primary/50 text-lg" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-8">
                  <FormField
                    control={form.control}
                    name="serviceId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-foreground text-sm uppercase tracking-widest opacity-70">Вид консультации</FormLabel>
                        <Select 
                          onValueChange={(val) => {
                            field.onChange(parseInt(val));
                            const service = services?.find(s => s.id === parseInt(val));
                            if (service?.type === "online") form.setValue("sessionType", "online");
                            if (service?.type === "offline") form.setValue("sessionType", "offline");
                          }} 
                          defaultValue={field.value?.toString()}
                          disabled={isLoadingServices}
                        >
                          <FormControl>
                            <SelectTrigger className="rounded-2xl h-14 bg-white/5 border-2 border-orange-900/40 focus:border-primary/50 text-lg">
                              <SelectValue placeholder={isLoadingServices ? "Загрузка..." : "Выберите услугу"} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-2xl glass-panel border-orange-900/40">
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
                    name="sessionType"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel className="text-foreground text-sm uppercase tracking-widest opacity-70">Формат встречи</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            value={field.value}
                            className="flex gap-4"
                            disabled={selectedService?.type !== "both" && !!selectedService}
                          >
                            <FormItem className="flex items-center space-x-3 space-y-0 bg-white/5 p-3 rounded-xl border-2 border-orange-900/40 flex-1">
                              <FormControl>
                                <RadioGroupItem value="online" />
                              </FormControl>
                              <FormLabel className="font-normal flex items-center gap-2 cursor-pointer">
                                <Globe className="w-4 h-4 text-primary" /> Онлайн
                              </FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0 bg-white/5 p-3 rounded-xl border-2 border-orange-900/40 flex-1">
                              <FormControl>
                                <RadioGroupItem value="offline" />
                              </FormControl>
                              <FormLabel className="font-normal flex items-center gap-2 cursor-pointer">
                                <MapPin className="w-4 h-4 text-primary" /> Офлайн
                              </FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        {field.value === "offline" && settings?.officeAddress && (
                          <FormDescription className="text-primary/70 text-xs flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> {settings.officeAddress}
                          </FormDescription>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground text-sm uppercase tracking-widest opacity-70">Комментарий (необязательно)</FormLabel>
                    <FormControl>
                      <Textarea
                        data-testid="input-message"
                        placeholder="Опишите ваш запрос или пожелания к сессии..."
                        className="rounded-2xl bg-white/5 border-2 border-orange-900/40 focus:border-primary/50 text-lg resize-none min-h-[100px]"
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

              <div className="space-y-1.5 -mt-2">
                <FormField
                  control={form.control}
                  name="consent"
                  render={({ field }) => (
                    <FormItem className="space-y-0">
                      <label htmlFor="consent-checkbox" className="flex items-start gap-2 cursor-pointer">
                        <FormControl>
                          <input
                            id="consent-checkbox"
                            type="checkbox"
                            checked={field.value}
                            onChange={field.onChange}
                            className="mt-0.5 w-4 h-4 accent-primary cursor-pointer rounded shrink-0"
                          />
                        </FormControl>
                        <span className="text-xs font-light text-foreground/70 leading-snug">
                          Я согласен на обработку моих персональных данных
                        </span>
                      </label>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="marketingConsent"
                  render={({ field }) => (
                    <FormItem className="space-y-0">
                      <label htmlFor="marketing-checkbox" className="flex items-start gap-2 cursor-pointer">
                        <FormControl>
                          <input
                            id="marketing-checkbox"
                            type="checkbox"
                            checked={field.value}
                            onChange={field.onChange}
                            className="mt-0.5 w-4 h-4 accent-primary cursor-pointer rounded shrink-0"
                          />
                        </FormControl>
                        <span className="text-xs font-light text-foreground/70 leading-snug">
                          Я согласен на рассылку рекламных материалов (напоминания, уведомления...)
                        </span>
                      </label>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </form>
          </Form>
        </Card>
      </div>
    </div>
  );
}
