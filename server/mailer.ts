import nodemailer from "nodemailer";

const FROM = "rsssem@mail.ru";
const TO = "kovalevskaya_mar@mail.ru";

const transporter = nodemailer.createTransport({
  host: "smtp.mail.ru",
  port: 465,
  secure: true,
  auth: {
    user: FROM,
    pass: process.env.MAIL_PASSWORD,
  },
});

export async function sendBookingNotification(booking: {
  name: string;
  phone: string;
  email?: string | null;
  date: Date | string;
  sessionType: string;
  message?: string | null;
  serviceName?: string;
}) {
  const dateStr = new Date(booking.date).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Moscow",
  });

  const sessionLabel = booking.sessionType === "online" ? "Онлайн" : "Очно (в кабинете)";

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #fdf8f5; border-radius: 12px;">
      <h2 style="color: #7c3f2b; margin-bottom: 20px;">Новая запись на консультацию</h2>
      <table style="width: 100%; border-collapse: collapse;">
        <tr><td style="padding: 8px 0; color: #666; width: 40%;">Клиент</td><td style="padding: 8px 0; font-weight: bold;">${booking.name}</td></tr>
        <tr><td style="padding: 8px 0; color: #666;">Телефон</td><td style="padding: 8px 0;">${booking.phone}</td></tr>
        ${booking.email ? `<tr><td style="padding: 8px 0; color: #666;">Email</td><td style="padding: 8px 0;">${booking.email}</td></tr>` : ""}
        <tr><td style="padding: 8px 0; color: #666;">Дата и время</td><td style="padding: 8px 0; font-weight: bold; color: #7c3f2b;">${dateStr}</td></tr>
        <tr><td style="padding: 8px 0; color: #666;">Формат</td><td style="padding: 8px 0;">${sessionLabel}</td></tr>
        ${booking.serviceName ? `<tr><td style="padding: 8px 0; color: #666;">Услуга</td><td style="padding: 8px 0;">${booking.serviceName}</td></tr>` : ""}
        ${booking.message ? `<tr><td style="padding: 8px 0; color: #666;">Запрос</td><td style="padding: 8px 0; font-style: italic;">${booking.message}</td></tr>` : ""}
      </table>
      <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e0d5cc; font-size: 12px; color: #999;">
        Сообщение отправлено автоматически с сайта marina-kovalevskaya.ru
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"Сайт Марины Ковалевской" <${FROM}>`,
    to: TO,
    subject: `Новая запись: ${booking.name} — ${dateStr}`,
    html,
  });
}
