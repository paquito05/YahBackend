import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState,
  WASocket,
} from '@whiskeysockets/baileys';
import * as path from 'path';
import * as fs from 'fs';
import pino from 'pino';
import * as QRCode from 'qrcode';

@Injectable()
export class WhatsappService implements OnModuleInit, OnModuleDestroy {
  private sockets = new Map<number, WASocket>();
  private qrs = new Map<number, string>();
  private connectionStatuses = new Map<number, string>(); // 'CONNECTING' | 'CONNECTED' | 'DISCONNECTED' | 'QR'

  async onModuleInit() {
    // Buscar sesiones guardadas e inicializarlas
    const sessionsDir = path.join(process.cwd(), 'whatsapp_sessions');
    if (fs.existsSync(sessionsDir)) {
      try {
        const dirs = fs.readdirSync(sessionsDir);
        for (const dirName of dirs) {
          if (dirName.startsWith('company_')) {
            const companyIdStr = dirName.replace('company_', '');
            const companyId = parseInt(companyIdStr, 10);
            if (!isNaN(companyId)) {
              console.log(`[Whatsapp] Auto-reconnecting WhatsApp session for company ${companyId}`);
              this.initSocket(companyId).catch((err) => {
                console.error(`[Whatsapp] Error auto-reconnecting company ${companyId}:`, err);
              });
            }
          }
        }
      } catch (e) {
        console.error('[Whatsapp] Error reading sessions directory:', e);
      }
    }
  }

  onModuleDestroy() {
    for (const [companyId, sock] of this.sockets.entries()) {
      try {
        sock.end(undefined);
      } catch (e) {}
    }
  }

  async getStatus(companyId: number): Promise<{ status: string; qr?: string }> {
    const status = this.connectionStatuses.get(companyId) || 'DISCONNECTED';
    const qr = this.qrs.get(companyId);
    let qrDataUrl: string | undefined = undefined;
    if (qr) {
      try {
        qrDataUrl = await QRCode.toDataURL(qr);
      } catch (e) {
        console.error('Error generating QR data URL:', e);
      }
    }
    return { status, qr: qrDataUrl };
  }

  async initSocket(companyId: number): Promise<void> {
    if (this.sockets.has(companyId)) {
      const currentStatus = this.connectionStatuses.get(companyId);
      if (currentStatus === 'CONNECTED' || currentStatus === 'CONNECTING') {
        return; // Ya está corriendo o conectando
      }
    }

    const sessionPath = path.join(process.cwd(), 'whatsapp_sessions', `company_${companyId}`);
    
    // Crear el directorio de sesiones si no existe
    const parentDir = path.dirname(sessionPath);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }

    const { state, saveCreds } = await useMultiFileAuthState(sessionPath);

    this.connectionStatuses.set(companyId, 'CONNECTING');

    const sock = makeWASocket({
      auth: state,
      printQRInTerminal: false,
      logger: pino({ level: 'silent' }),
    });

    this.sockets.set(companyId, sock);

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        this.qrs.set(companyId, qr);
        this.connectionStatuses.set(companyId, 'QR');
      }

      if (connection === 'close') {
        this.qrs.delete(companyId);
        const shouldReconnect =
          (lastDisconnect?.error as any)?.output?.statusCode !== DisconnectReason.loggedOut;
        
        console.log(`[Whatsapp] Connection closed for company ${companyId}. Reason:`, lastDisconnect?.error, 'Should reconnect:', shouldReconnect);

        if (shouldReconnect) {
          // Re-inicializar en un intervalo corto para evitar bucles infinitos inmediatos
          setTimeout(() => {
            this.initSocket(companyId).catch((err) => {
              console.error(`[Whatsapp] Re-init error for company ${companyId}:`, err);
            });
          }, 5000);
        } else {
          this.sockets.delete(companyId);
          this.connectionStatuses.set(companyId, 'DISCONNECTED');
          try {
            fs.rmSync(sessionPath, { recursive: true, force: true });
          } catch (e) {}
        }
      } else if (connection === 'open') {
        this.qrs.delete(companyId);
        this.connectionStatuses.set(companyId, 'CONNECTED');
        console.log(`[Whatsapp] Connection opened successfully for company ${companyId}`);
      }
    });
  }

  async logout(companyId: number): Promise<void> {
    const sock = this.sockets.get(companyId);
    if (sock) {
      try {
        await sock.logout();
      } catch (e) {}
      this.sockets.delete(companyId);
    }
    this.qrs.delete(companyId);
    this.connectionStatuses.set(companyId, 'DISCONNECTED');

    const sessionPath = path.join(process.cwd(), 'whatsapp_sessions', `company_${companyId}`);
    try {
      fs.rmSync(sessionPath, { recursive: true, force: true });
    } catch (e) {}
  }

  async sendPdf(companyId: number, phone: string, pdfBuffer: Buffer, filename: string, text: string): Promise<boolean> {
    const sock = this.sockets.get(companyId);
    const isConnected = this.connectionStatuses.get(companyId) === 'CONNECTED';
    if (!sock || !isConnected) {
      console.warn(`[Whatsapp] Cannot send PDF. Company ${companyId} WhatsApp is not connected.`);
      return false;
    }

    try {
      let formattedPhone = phone.replace(/\D/g, ''); // Solo números
      if (!formattedPhone.startsWith('51') && formattedPhone.length === 9) {
        formattedPhone = '51' + formattedPhone; // Prefijo de Perú
      }
      const jid = `${formattedPhone}@s.whatsapp.net`;

      await sock.sendMessage(jid, {
        document: pdfBuffer,
        mimetype: 'application/pdf',
        fileName: filename,
        caption: text,
      });

      console.log(`[Whatsapp] PDF sent successfully to ${jid} for company ${companyId}`);
      return true;
    } catch (error) {
      console.error(`[Whatsapp] Error sending PDF to ${phone} for company ${companyId}:`, error);
      return false;
    }
  }
}
