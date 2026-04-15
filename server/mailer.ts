import nodemailer from "nodemailer";

/** Escapes HTML special characters to prevent injection in email templates */
function esc(str: string | null | undefined): string {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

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
        <tr><td style="padding: 8px 0; color: #666; width: 40%;">Клиент</td><td style="padding: 8px 0; font-weight: bold;">${esc(booking.name)}</td></tr>
        <tr><td style="padding: 8px 0; color: #666;">Телефон</td><td style="padding: 8px 0;">${esc(booking.phone)}</td></tr>
        ${booking.email ? `<tr><td style="padding: 8px 0; color: #666;">Email</td><td style="padding: 8px 0;">${esc(booking.email)}</td></tr>` : ""}
        <tr><td style="padding: 8px 0; color: #666;">Дата и время</td><td style="padding: 8px 0; font-weight: bold; color: #7c3f2b;">${esc(dateStr)}</td></tr>
        <tr><td style="padding: 8px 0; color: #666;">Формат</td><td style="padding: 8px 0;">${esc(sessionLabel)}</td></tr>
        ${booking.serviceName ? `<tr><td style="padding: 8px 0; color: #666;">Услуга</td><td style="padding: 8px 0;">${esc(booking.serviceName)}</td></tr>` : ""}
        ${booking.message ? `<tr><td style="padding: 8px 0; color: #666;">Запрос</td><td style="padding: 8px 0; font-style: italic;">${esc(booking.message)}</td></tr>` : ""}
      </table>
      <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e0d5cc; font-size: 12px; color: #999;">
        Сообщение отправлено автоматически с сайта marina-kovalevskaya.ru
      </div>
    </div>
  `;

  console.log(`[mailer] Sending admin notification to ${TO} for booking: ${booking.name}`);
  await transporter.sendMail({
    from: `"Сайт Марины Ковалевской" <${FROM}>`,
    to: TO,
    subject: `Новая запись: ${booking.name} — ${dateStr}`,
    html,
  });
  console.log(`[mailer] Admin notification sent OK`);
}

export async function sendClientConfirmation(booking: {
  name: string;
  email: string;
  date: Date | string;
  sessionType: string;
  serviceName?: string;
  durationMinutes?: number;
}) {
  const start = new Date(booking.date);
  const duration = booking.durationMinutes ?? 60;
  const end = new Date(start.getTime() + duration * 60 * 1000);

  const dateStr = start.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Moscow",
  });

  const sessionLabel = booking.sessionType === "online" ? "Онлайн" : "Очно (в кабинете)";

  // Format date for ICS (UTC): YYYYMMDDTHHMMSSZ
  const fmtIcs = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

  // Google Calendar link
  const gcTitle = encodeURIComponent("Сессия с психологом Мариной Ковалевской");
  const gcDetails = encodeURIComponent(
    `${booking.serviceName ? booking.serviceName + " · " : ""}${sessionLabel}`
  );
  const gcDates = `${fmtIcs(start)}/${fmtIcs(end)}`;
  const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${gcTitle}&dates=${gcDates}&details=${gcDetails}`;

  // ICS file content
  const uid = `booking-${start.getTime()}@marina-kovalevskaya.ru`;
  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Marina Kovalevskaya//Psychology//RU",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${fmtIcs(new Date())}`,
    `DTSTART:${fmtIcs(start)}`,
    `DTEND:${fmtIcs(end)}`,
    `SUMMARY:Сессия с психологом Мариной Ковалевской`,
    `DESCRIPTION:${booking.serviceName ? booking.serviceName + " · " : ""}${sessionLabel}`,
    `ORGANIZER;CN=Марина Ковалевская:mailto:${FROM}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; background: #fdf8f5; border-radius: 16px;">
      <h2 style="color: #7c3f2b; margin-bottom: 8px; font-size: 22px;">Вы записаны на сессию</h2>
      <p style="color: #555; margin-bottom: 28px; font-size: 15px;">Здравствуйте, ${esc(booking.name)}! Ваша запись подтверждена.</p>

      <div style="background: #fff8f4; border-left: 4px solid #a0522d; border-radius: 8px; padding: 20px 24px; margin-bottom: 28px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; color: #888; font-size: 13px; width: 40%;">Дата и время</td>
            <td style="padding: 8px 0; font-weight: bold; color: #7c3f2b; font-size: 15px;">${esc(dateStr)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #888; font-size: 13px;">Продолжительность</td>
            <td style="padding: 8px 0; font-size: 14px;">${duration} минут</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #888; font-size: 13px;">Формат</td>
            <td style="padding: 8px 0; font-size: 14px;">${esc(sessionLabel)}</td>
          </tr>
          ${booking.serviceName ? `<tr><td style="padding: 8px 0; color: #888; font-size: 13px;">Услуга</td><td style="padding: 8px 0; font-size: 14px;">${esc(booking.serviceName)}</td></tr>` : ""}
        </table>
      </div>

      <p style="color: #555; font-size: 14px; line-height: 1.7; margin-bottom: 24px;">
        Пожалуйста, приходите вовремя — это позволяет нам с уважением относиться к времени друг друга и провести сессию в полном объёме.
      </p>

      <div style="margin-bottom: 28px;">
        <p style="color: #555; font-size: 13px; margin-bottom: 12px; font-weight: bold;">Добавить в календарь:</p>
        <div style="display: flex; gap: 12px; flex-wrap: wrap;">
          <a href="${googleCalUrl}" target="_blank"
            style="display: inline-block; background: #4285F4; color: #fff; text-decoration: none; padding: 10px 20px; border-radius: 8px; font-size: 13px; font-weight: bold;">
            📅 Google Calendar
          </a>
          <span style="display: inline-block; background: #7c3f2b; color: #fff; padding: 10px 20px; border-radius: 8px; font-size: 13px; font-weight: bold;">
            📎 Файл .ics во вложении — откройте его, чтобы добавить в календарь телефона
          </span>
        </div>
      </div>

      <p style="color: #555; font-size: 14px; line-height: 1.7; margin-bottom: 28px;">
        Если у вас возникли вопросы или вам необходимо перенести запись — пожалуйста, свяжитесь со мной заблаговременно.
      </p>

      <p style="color: #7c3f2b; font-size: 15px; margin-bottom: 4px; font-style: italic;">С теплом,</p>
      <p style="color: #7c3f2b; font-size: 15px; font-weight: bold; margin-bottom: 0;">Марина Ковалевская</p>
      <p style="color: #999; font-size: 12px; margin-top: 4px;">психолог · коуч</p>

      <div style="margin-top: 28px; padding-top: 16px; border-top: 1px solid #e0d5cc; font-size: 11px; color: #bbb;">
        Это письмо отправлено автоматически. Пожалуйста, не отвечайте на него.
      </div>
    </div>
  `;

  const maskedEmail = booking.email.replace(/(.{2}).+(@.+)/, "$1***$2");
  console.log(`[mailer] Sending client confirmation to ${maskedEmail}`);
  await transporter.sendMail({
    from: `"Марина Ковалевская" <${FROM}>`,
    to: booking.email,
    subject: `Подтверждение записи — ${dateStr}`,
    html,
    attachments: [
      {
        filename: "session.ics",
        content: icsContent,
        contentType: "text/calendar; charset=utf-8; method=PUBLISH",
      },
    ],
  });
  console.log(`[mailer] Client confirmation sent OK to ${maskedEmail}`);
}
