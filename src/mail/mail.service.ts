import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, Transporter } from 'nodemailer';

export interface AlertMailData {
  severity: string;
  message: string;
  serverName: string;
  serverIp: string;
  createdAt: Date;
}

/** Échappe le HTML pour éviter d'injecter du contenu dans le mail. */
const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter;
  private readonly from: string;
  private readonly enabled: boolean;

  constructor(config: ConfigService) {
    this.enabled = config.get('MAIL_ENABLED', 'true') !== 'false';
    this.from = config.get('MAIL_FROM', 'CloudOps Manager <alerts@cloudops.local>');
    this.transporter = createTransport({
      host: config.get('MAIL_HOST', 'localhost'),
      port: Number(config.get('MAIL_PORT', 1025)),
      secure: false, // Mailpit n'utilise pas TLS
      connectionTimeout: 3000,
      greetingTimeout: 3000,
    });
  }

  /** Envoie un mail d'alerte. Ne lève jamais d'erreur : un mail raté ne doit pas casser l'API. */
  async sendAlert(recipients: string[], data: AlertMailData): Promise<void> {
    if (!this.enabled || recipients.length === 0) return;
    try {
      await this.transporter.sendMail({
        from: this.from,
        to: recipients,
        subject: `[${data.severity}] Alerte CloudOps - ${data.serverName}`,
        text:
          `Nouvelle alerte ${data.severity}\n\nServeur : ${data.serverName} (${data.serverIp})\n` +
          `Message : ${data.message}\nDate : ${data.createdAt.toISOString()}`,
        html:
          `<h2>Nouvelle alerte <span style="color:#c0392b">${esc(data.severity)}</span></h2>` +
          `<p><b>Serveur :</b> ${esc(data.serverName)} (${esc(data.serverIp)})</p>` +
          `<p><b>Message :</b> ${esc(data.message)}</p>` +
          `<p><b>Date :</b> ${data.createdAt.toISOString()}</p>`,
      });
      this.logger.log(`Mail d'alerte envoyé à ${recipients.length} destinataire(s)`);
    } catch (err) {
      this.logger.warn(`Envoi du mail impossible : ${(err as Error).message}`);
    }
  }
}
