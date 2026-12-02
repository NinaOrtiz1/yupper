import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { AppError } from '../lib/http';
import { safeErrorDetails } from '../lib/safe-error';

export function isMailConfigured(): boolean {
  return Boolean(env.SMTP_HOST && env.MAIL_FROM);
}

export async function sendPasswordResetEmail(to: string, token: string): Promise<void> {
  const host = env.SMTP_HOST;
  const from = env.MAIL_FROM;
  if (!host || !from) {
    throw new AppError(
      503,
      'La recuperación por correo no está configurada. Contacta al administrador.',
      'EMAIL_NOT_CONFIGURED',
    );
  }

  const resetUrl = new URL(
    `/restablecer-contrasena?token=${encodeURIComponent(token)}`,
    env.CLIENT_URL,
  ).toString();
  const transport = nodemailer.createTransport({
    host,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    ...(env.SMTP_USER && env.SMTP_PASS
      ? { auth: { user: env.SMTP_USER, pass: env.SMTP_PASS } }
      : {}),
  });

  try {
    await transport.sendMail({
      from,
      to,
      subject: 'Restablece tu contraseña de YUPPER',
      text: `Solicitaste restablecer tu contraseña. Abre este enlace antes de una hora: ${resetUrl}`,
      html: `<p>Solicitaste restablecer tu contraseña.</p><p><a href="${resetUrl}">Restablecer contraseña</a></p><p>El enlace caduca en una hora. Si no solicitaste este cambio, ignora este correo.</p>`,
    });
  } catch (error) {
    console.error('[mail] No fue posible enviar el correo de recuperación.', safeErrorDetails(error));
    throw new AppError(
      503,
      'No fue posible enviar el correo de recuperación. Inténtalo más tarde.',
      'EMAIL_DELIVERY_FAILED',
    );
  } finally {
    transport.close();
  }
}
