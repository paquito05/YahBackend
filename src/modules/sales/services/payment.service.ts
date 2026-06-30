import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '../entities/payment.entity';
import { CreatePaymentDto } from '../dto/create-payment.dto';
import { UpdatePaymentDto } from '../dto/update-payment.dto';
import { Table } from 'src/modules/tables/entities/table.entity';
import { Order } from '../entities/order.entity';
import { Document } from '../entities/document.entity';
import { WhatsappLog } from '../entities/whatsapp-log.entity';
import { generateInvoicePdf } from '../helpers/pdf-generator.helper';
import { WhatsappService } from './whatsapp.service';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Table)
    private readonly tableRepo: Repository<Table>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(Document)
    private readonly documentRepo: Repository<Document>,
    @InjectRepository(WhatsappLog)
    private readonly whatsappLogRepo: Repository<WhatsappLog>,
    private readonly whatsappService: WhatsappService,
  ) {}

  async create(dto: CreatePaymentDto) {
    const payment = this.paymentRepo.create({
      order: { id: dto.orderId },
      method: dto.method,
      amount: dto.amount,
    });

    const order = await this.orderRepo.findOne({
      relations: ['table', 'company'],
      where: { id: dto.orderId },
    });

    if (!order)
      throw new NotFoundException(`Pedido con id ${dto.orderId} no encontrado`);

    if (Number(order.total) === dto.amount) {
      await this.orderRepo.update({ id: dto.orderId }, { state: 'PAGADO' });
    }

    if (order.table) {
      const table = await this.tableRepo.findOne({
        where: { id: order.table.id },
      });
      if (!table)
        throw new NotFoundException(
          `Mesa con id ${order.table.id} no encontrada`,
        );
      await this.tableRepo.update({ id: table.id }, { state: 'available' });
    }

    let pdfUrl = '';
    if (dto.documentType && dto.documentType !== 'NONE') {
      const doc = await this.documentRepo.save(
        this.documentRepo.create({
          order: { id: dto.orderId },
          type: dto.documentType,
          documentNumber: dto.documentNumber,
          clientName: dto.clientName,
          pdfUrl: '',
        })
      );
      doc.pdfUrl = `${process.env.APP_URL || 'http://localhost:3003'}/payments/document/${doc.id}/pdf`;
      await this.documentRepo.save(doc);
      pdfUrl = doc.pdfUrl;
    }

    if (dto.whatsappNumber) {
      if (dto.documentType && dto.documentType !== 'NONE') {
        // Enviar asíncronamente para no bloquear la transacción
        this.sendPdfViaWhatsapp(order.company?.id || 1, dto.whatsappNumber, dto.orderId, dto.documentType, dto.format || 'ticket')
          .catch(err => console.error('[Whatsapp] Async send error:', err));
      } else {
        await this.whatsappLogRepo.save(
          this.whatsappLogRepo.create({
            order: { id: dto.orderId },
            phone: dto.whatsappNumber,
            status: 'PENDING',
          })
        );
      }
    }

    const savedPayment = await this.paymentRepo.save(payment);
    return {
      payment: savedPayment,
      pdfUrl,
    };
  }

  async createDocumentOnly(dto: CreatePaymentDto) {
    const order = await this.orderRepo.findOne({
      relations: ['company'],
      where: { id: dto.orderId },
    });

    if (!order)
      throw new NotFoundException(`Pedido con id ${dto.orderId} no encontrado`);

    let pdfUrl = '';
    if (dto.documentType && dto.documentType !== 'NONE') {
      const doc = await this.documentRepo.save(
        this.documentRepo.create({
          order: { id: dto.orderId },
          type: dto.documentType,
          documentNumber: dto.documentNumber,
          clientName: dto.clientName,
          pdfUrl: '',
        })
      );
      doc.pdfUrl = `${process.env.APP_URL || 'http://localhost:3003'}/payments/document/${doc.id}/pdf`;
      await this.documentRepo.save(doc);
      pdfUrl = doc.pdfUrl;
    }

    if (dto.whatsappNumber) {
      if (dto.documentType && dto.documentType !== 'NONE') {
        this.sendPdfViaWhatsapp(order.company?.id || 1, dto.whatsappNumber, dto.orderId, dto.documentType, dto.format || 'ticket')
          .catch(err => console.error('[Whatsapp] Async send error:', err));
      } else {
        await this.whatsappLogRepo.save(
          this.whatsappLogRepo.create({
            order: { id: dto.orderId },
            phone: dto.whatsappNumber,
            status: 'PENDING',
          })
        );
      }
    }

    return { success: true, message: 'Documento generado con éxito', pdfUrl };
  }

  findAll() {
    return this.paymentRepo.find({ relations: ['order'] });
  }

  findByOrder(orderId: number) {
    return this.paymentRepo.find({
      where: { order: { id: orderId } },
      relations: ['order'],
    });
  }

  async findOne(id: number) {
    const payment = await this.paymentRepo.findOne({
      where: { id },
      relations: ['order'],
    });
    if (!payment)
      throw new NotFoundException(`Pago con id ${id} no encontrado`);
    return payment;
  }

  async update(id: number, dto: UpdatePaymentDto) {
    const payment = await this.findOne(id);
    Object.assign(payment, dto);
    return this.paymentRepo.save(payment);
  }

  async generatePdf(id: number, format: 'a4' | 'ticket' = 'a4') {
    const docEntity = await this.documentRepo.findOne({
      where: { id },
      relations: [
        'order',
        'order.company',
        'order.orderDetails',
        'order.orderDetails.product',
        'order.table',
      ],
    });

    if (!docEntity) {
      throw new NotFoundException(`Comprobante con id ${id} no encontrado`);
    }

    return generateInvoicePdf(docEntity, format);
  }

  async sendPdfViaWhatsapp(companyId: number, phone: string, orderId: number, documentType: string, format = 'ticket') {
    try {
      // Buscar el documento correspondiente a la orden
      const docEntity = await this.documentRepo.findOne({
        where: { order: { id: orderId }, type: documentType },
        relations: ['order'],
      });

      if (!docEntity) {
        console.warn(`[Whatsapp] No document found to send for order ${orderId}`);
        return;
      }

      // Generar el buffer del PDF en el formato correspondiente (a4 | ticket)
      const buffer = await this.generatePdf(docEntity.id, format as 'a4' | 'ticket');

      const isBoleta = docEntity.type === 'BOLETA';
      const series = isBoleta ? 'B003' : 'F003';
      const docNumberFormatted = `${series}-${String(docEntity.id).padStart(2, '0')}`;
      const filename = `${docEntity.type}_${docNumberFormatted}.pdf`;

      const text = `Hola ${docEntity.clientName || 'Cliente'}, aquí tienes tu ${docEntity.type.toLowerCase()} electrónica N° ${docNumberFormatted}. ¡Gracias por tu compra!`;

      // Enviar por WhatsApp usando Baileys
      const success = await this.whatsappService.sendPdf(companyId, phone, buffer, filename, text);

      // Guardar en log
      await this.whatsappLogRepo.save(
        this.whatsappLogRepo.create({
          order: { id: orderId },
          phone,
          status: success ? 'SENT' : 'FAILED',
          sentAt: success ? new Date() : null,
        })
      );
    } catch (error) {
      console.error('[Whatsapp] Error sending PDF via WhatsApp:', error);
      try {
        await this.whatsappLogRepo.save(
          this.whatsappLogRepo.create({
            order: { id: orderId },
            phone,
            status: 'FAILED',
          })
        );
      } catch (e) {}
    }
  }

  async remove(id: number) {
    const payment = await this.findOne(id);
    return this.paymentRepo.remove(payment);
  }
}
