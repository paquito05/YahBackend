import * as PDFDocument from 'pdfkit';
import * as QRCode from 'qrcode';
import { Document } from '../entities/document.entity';

// Función para convertir números a letras en español
function numeroALetras(num: number): string {
  const Unidades = (n: number) => {
    switch (n) {
      case 1: return 'UN';
      case 2: return 'DOS';
      case 3: return 'TRES';
      case 4: return 'CUATRO';
      case 5: return 'CINCO';
      case 6: return 'SEIS';
      case 7: return 'SIETE';
      case 8: return 'OCHO';
      case 9: return 'NUEVE';
      default: return '';
    }
  };

  const Decenas = (n: number) => {
    const decena = Math.floor(n / 10);
    const unidad = n % 10;
    switch (decena) {
      case 1:
        switch (unidad) {
          case 0: return 'DIEZ';
          case 1: return 'ONCE';
          case 2: return 'DOCE';
          case 3: return 'TRECE';
          case 4: return 'CATORCE';
          case 5: return 'QUINCE';
          default: return 'DIECI' + Unidades(unidad);
        }
      case 2:
        if (unidad === 0) return 'VEINTE';
        return 'VEINTI' + Unidades(unidad);
      case 3: return 'TREINTA' + (unidad > 0 ? ' Y ' + Unidades(unidad) : '');
      case 4: return 'CUARENTA' + (unidad > 0 ? ' Y ' + Unidades(unidad) : '');
      case 5: return 'CINCUENTA' + (unidad > 0 ? ' Y ' + Unidades(unidad) : '');
      case 6: return 'SESENTA' + (unidad > 0 ? ' Y ' + Unidades(unidad) : '');
      case 7: return 'SETENTA' + (unidad > 0 ? ' Y ' + Unidades(unidad) : '');
      case 8: return 'OCHENTA' + (unidad > 0 ? ' Y ' + Unidades(unidad) : '');
      case 9: return 'NOVENTA' + (unidad > 0 ? ' Y ' + Unidades(unidad) : '');
      default: return Unidades(n);
    }
  };

  const Centenas = (n: number) => {
    const centena = Math.floor(n / 100);
    const resto = n % 100;
    switch (centena) {
      case 1:
        if (resto === 0) return 'CIEN';
        return 'CIENTO ' + Decenas(resto);
      case 2: return 'DOSCIENTOS ' + Decenas(resto);
      case 3: return 'TRESCIENTOS ' + Decenas(resto);
      case 4: return 'CUATROCIENTOS ' + Decenas(resto);
      case 5: return 'QUINIENTOS ' + Decenas(resto);
      case 6: return 'SEISCIENTOS ' + Decenas(resto);
      case 7: return 'SETECIENTOS ' + Decenas(resto);
      case 8: return 'OCHOCIENTOS ' + Decenas(resto);
      case 9: return 'NOVECIENTOS ' + Decenas(resto);
      default: return Decenas(n);
    }
  };

  const entero = Math.floor(num);
  if (entero === 0) return 'CERO';
  
  if (entero < 100) return Decenas(entero);
  if (entero < 1000) return Centenas(entero);
  
  // Para miles
  const miles = Math.floor(entero / 1000);
  const restoMiles = entero % 1000;
  let result = '';
  if (miles === 1) {
    result = 'MIL';
  } else {
    result = Centenas(miles) + ' MIL';
  }
  if (restoMiles > 0) {
    result += ' ' + Centenas(restoMiles);
  }
  return result.trim();
}

export async function generateInvoicePdf(docEntity: Document, format: 'a4' | 'ticket' = 'a4'): Promise<Buffer> {
  const order = docEntity.order;
  const company = order.company || {
    name: 'EMPRESA PRUEBA',
    legalName: 'EMPRESA PRUEBA S.A.C.',
    documentNumber: '10454873359',
    address: 'Calle Centenarios #140 - Miraflores',
    phone: '+51 976286352',
    email: 'miemail@gmail.com',
    logoUrl: '',
  };

  // Intentar descargar el logo
  let logoBuffer: Buffer | null = null;
  if (company.logoUrl) {
    try {
      const res = await fetch(company.logoUrl);
      if (res.ok) {
        const arrayBuffer = await res.arrayBuffer();
        logoBuffer = Buffer.from(arrayBuffer);
      }
    } catch (e) {
      console.error('Error fetching logo image for PDF:', e);
    }
  }

  // Generar QR Code
  let qrBuffer: Buffer | null = null;
  try {
    qrBuffer = await QRCode.toBuffer(
      docEntity.pdfUrl || `http://consulta.susii.com/documento/${docEntity.id}`,
      { margin: 1, width: 120 }
    );
  } catch (e) {
    console.error('Error generating QR code:', e);
  }

  return new Promise((resolve, reject) => {
    const isBoleta = docEntity.type === 'BOLETA';
    const series = isBoleta ? 'B003' : 'F003';
    const docNumberFormatted = `${series}-${String(docEntity.id).padStart(2, '0')}`;

    // Configuración del tamaño del documento
    let pdfOptions: PDFKit.PDFDocumentOptions = { margin: 30 };
    if (format === 'ticket') {
      const itemsCount = order.orderDetails?.length || 0;
      const calculatedHeight = 310 + (itemsCount * 28) + 210;
      pdfOptions = {
        size: [226, calculatedHeight],
        margin: 15,
      };
    } else {
      pdfOptions = {
        size: 'A4',
        margin: 40,
      };
    }

    const doc = new PDFDocument(pdfOptions);
    const chunks: Buffer[] = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', (err) => reject(err));

    if (format === 'a4') {
      // --- FORMATO A4 ---
      let companyTextY = 40;
      if (logoBuffer) {
        try {
          doc.image(logoBuffer, 40, 40, { width: 100 });
          companyTextY = 150; // Ajuste dinámico de espacio para el logo
        } catch (e) {
          console.error('Error rendering logo image in A4 PDF:', e);
        }
      }

      // Datos Empresa (Izquierda)
      doc.fillColor('#000000');
      doc.font('Helvetica-Bold').fontSize(11).text(company.name.toUpperCase(), 40, companyTextY);
      doc.font('Helvetica').fontSize(8).fillColor('#333333');
      doc.text(company.legalName || '', 40, companyTextY + 16);
      doc.text(company.address || '', 40, companyTextY + 26, { width: 300 });
      doc.text(`Correo electrónico: ${company.email || ''}`, 40, companyTextY + 36);
      doc.text(`Teléfono: ${company.phone || ''}`, 40, companyTextY + 46);

      // Recuadro del RUC y Número de Comprobante (Derecha)
      doc.rect(380, 40, 175, 80).lineWidth(1).stroke('#000000');
      doc.fillColor('#000000');
      doc.font('Helvetica-Bold').fontSize(10);
      doc.text(`R.U.C. N° ${company.documentNumber}`, 380, 50, { width: 175, align: 'center' });
      doc.fontSize(9).text(`${docEntity.type || 'BOLETA'} DE VENTA ELECTRÓNICA`, 380, 70, { width: 175, align: 'center' });
      doc.fontSize(11).text(docNumberFormatted, 380, 95, { width: 175, align: 'center' });

      // Datos de la venta / Cliente (Recuadro medio)
      doc.rect(40, 210, 515, 65).lineWidth(1).stroke('#cbd5e1');
      doc.fillColor('#000000').font('Helvetica-Bold').fontSize(8);
      doc.text('Fecha emisión', 50, 220);
      doc.text('Señor(es)', 50, 235);
      doc.text(isBoleta ? 'DNI' : 'RUC', 50, 250);
      
      doc.text(':', 120, 220);
      doc.text(':', 120, 235);
      doc.text(':', 120, 250);

      doc.font('Helvetica').fillColor('#333333');
      doc.text(new Date(docEntity.createdAt || new Date()).toLocaleDateString('es-PE'), 130, 220);
      doc.text(docEntity.clientName || 'Clientes Varios', 130, 235);
      doc.text(docEntity.documentNumber || '00000000', 130, 250);

      // Tabla de productos
      const startTableY = 290;
      doc.rect(40, startTableY, 515, 20).fill('#f1f5f9');
      
      doc.fillColor('#000000').font('Helvetica-Bold').fontSize(8);
      doc.text('Cant.', 45, startTableY + 6);
      doc.text('Unidad', 85, startTableY + 6);
      doc.text('Descripción', 140, startTableY + 6);
      doc.text('P.U.', 440, startTableY + 6, { width: 50, align: 'right' });
      doc.text('Total', 500, startTableY + 6, { width: 50, align: 'right' });

      let currentY = startTableY + 20;
      doc.font('Helvetica').fillColor('#333333');

      const items = order.orderDetails || [];
      items.forEach((item) => {
        doc.moveTo(40, currentY).lineTo(555, currentY).lineWidth(0.5).stroke('#cbd5e1');
        
        doc.text(Number(item.quantity).toFixed(2), 45, currentY + 6);
        doc.text('UNIDAD', 85, currentY + 6);
        doc.text(item.product?.name || 'Producto', 140, currentY + 6, { width: 290 });
        doc.text(Number(item.unitPrice).toFixed(2), 440, currentY + 6, { width: 50, align: 'right' });
        doc.text(Number(item.subtotal).toFixed(2), 500, currentY + 6, { width: 50, align: 'right' });

        currentY += 20;
      });

      doc.moveTo(40, currentY).lineTo(555, currentY).lineWidth(1).stroke('#000000');

      // Totales
      const totalY = currentY + 15;
      const totalAmount = Number(order.total || 0);
      const subtotalAmount = totalAmount / 1.18;
      const igvAmount = totalAmount - subtotalAmount;

      doc.font('Helvetica-Bold').fillColor('#000000').fontSize(8);
      doc.text('SUB TOTAL', 370, totalY, { width: 100, align: 'left' });
      doc.text('S/', 470, totalY);
      doc.font('Helvetica').text(subtotalAmount.toFixed(2), 490, totalY, { width: 60, align: 'right' });

      doc.font('Helvetica-Bold').text('I.G.V. 18%', 370, totalY + 15, { width: 100, align: 'left' });
      doc.text('S/', 470, totalY + 15);
      doc.font('Helvetica').text(igvAmount.toFixed(2), 490, totalY + 15, { width: 60, align: 'right' });

      doc.font('Helvetica-Bold').fontSize(9).text('TOTAL', 370, totalY + 30, { width: 100, align: 'left' });
      doc.text('S/', 470, totalY + 30);
      doc.text(totalAmount.toFixed(2), 490, totalY + 30, { width: 60, align: 'right' });

      // Importe en letras
      doc.rect(40, totalY, 310, 80).lineWidth(1).stroke('#cbd5e1');
      doc.fontSize(7).font('Helvetica-Bold').text('IMPORTE EN LETRAS:', 50, totalY + 8);
      
      const centavos = Math.round((totalAmount % 1) * 100);
      const centavosStr = String(centavos).padStart(2, '0');
      const totalLetras = numeroALetras(totalAmount);
      
      doc.font('Helvetica').fontSize(7).text(`SON: ${totalLetras} CON ${centavosStr}/100 SOLES`, 50, totalY + 20, { width: 190 });

      if (qrBuffer) {
        doc.image(qrBuffer, 245, totalY + 5, { width: 70 });
      }

      // Observaciones
      doc.rect(40, totalY + 90, 515, 30).lineWidth(0.5).stroke('#cbd5e1');
      doc.font('Helvetica-Bold').fontSize(7).text('OBSERVACIONES:', 45, totalY + 95);

      doc.fontSize(7).fillColor('#94a3b8').text('Representación impresa de la Boleta de Venta Electrónica. Consulte su documento en https://consulta.susii.com', 40, totalY + 135, { align: 'center' });

    } else {
      // --- FORMATO TICKET (80mm) ---
      let companyTextY = 15;
      if (logoBuffer) {
        try {
          doc.image(logoBuffer, 73, 10, { width: 80 }); // Centrado
          companyTextY = 105; // SE INCREMENTA A 105 PARA EVITAR OVERLAP CON EL LOGO
        } catch (e) {
          console.error('Error rendering logo in ticket:', e);
        }
      }

      // Nombre y Datos de la empresa centrados
      doc.fillColor('#000000');
      doc.font('Helvetica-Bold').fontSize(9).text(company.name.toUpperCase(), 15, companyTextY, { align: 'center' });
      
      doc.font('Helvetica').fontSize(7).fillColor('#333333');
      doc.text(company.legalName || '', 15, companyTextY + 12, { align: 'center' });
      doc.text(company.address || '', 15, companyTextY + 20, { align: 'center', width: 196 });
      
      let nextY = doc.y + 2;
      doc.text(`Correo electrónico: ${company.email || ''}`, 15, nextY, { align: 'center' });
      doc.text(`Teléfono: ${company.phone || ''}`, 15, nextY + 8, { align: 'center' });
      doc.text(`R.U.C. N° ${company.documentNumber || ''}`, 15, nextY + 16, { align: 'center' });
      
      nextY = doc.y + 4;
      doc.font('Helvetica').fontSize(8).text(`${docEntity.type || 'BOLETA'} DE VENTA ELECTRÓNICA`, 15, nextY, { align: 'center' });
      doc.font('Helvetica-Bold').fontSize(9).text(docNumberFormatted, 15, nextY + 10, { align: 'center' });

      // Línea gruesa negra
      nextY = doc.y + 8;
      doc.moveTo(15, nextY).lineTo(211, nextY).lineWidth(1.5).stroke('#000000');

      // Fecha emisión
      nextY += 5;
      doc.font('Helvetica').fontSize(7).fillColor('#000000');
      doc.text(new Date(docEntity.createdAt || new Date()).toLocaleDateString('es-PE'), 15, nextY);

      // Línea delgada
      nextY += 10;
      doc.moveTo(15, nextY).lineTo(211, nextY).lineWidth(0.5).stroke('#000000');

      // Info Cliente
      nextY += 5;
      doc.font('Helvetica-Bold').fontSize(7);
      doc.text('Cliente:', 15, nextY);
      doc.text('DNI :', 15, nextY + 9);
      doc.text('Dirección:', 15, nextY + 18);

      doc.font('Helvetica').fillColor('#333333');
      doc.text(docEntity.clientName || 'Clientes Varios', 50, nextY, { width: 155 });
      doc.text(docEntity.documentNumber || '00000000', 50, nextY + 9);
      doc.text('-', 60, nextY + 18);

      // Línea delgada
      nextY = doc.y + 6;
      doc.moveTo(15, nextY).lineTo(211, nextY).lineWidth(0.5).stroke('#000000');

      // Encabezados Tabla
      nextY += 4;
      doc.font('Helvetica-Bold').fillColor('#000000');
      doc.text('Cant.', 15, nextY);
      doc.text('DESCRIPCIÓN', 45, nextY);
      doc.text('P.Unit', 145, nextY, { width: 30, align: 'right' });
      doc.text('TOTAL', 175, nextY, { width: 36, align: 'right' });
      
      nextY += 10;
      doc.moveTo(15, nextY).lineTo(211, nextY).lineWidth(0.5).stroke('#000000');

      // Items
      nextY += 4;
      doc.font('Helvetica').fillColor('#333333');

      const items = order.orderDetails || [];
      items.forEach((item) => {
        const prodName = item.product?.name || 'Producto';
        doc.text(Number(item.quantity).toFixed(2), 15, nextY);
        doc.text('NIU', 35, nextY);
        doc.text(prodName.substring(0, 18), 53, nextY);
        doc.text(Number(item.unitPrice).toFixed(2), 145, nextY, { width: 30, align: 'right' });
        doc.text(Number(item.subtotal).toFixed(2), 175, nextY, { width: 36, align: 'right' });
        nextY += 12;
      });

      doc.moveTo(15, nextY).lineTo(211, nextY).lineWidth(0.5).stroke('#000000');
      nextY += 6;

      const totalAmount = Number(order.total || 0);
      const subtotalAmount = totalAmount / 1.18;
      const igvAmount = totalAmount - subtotalAmount;

      doc.font('Helvetica').fillColor('#000000');
      
      doc.text('SUB TOTAL', 60, nextY);
      doc.text('S/', 150, nextY);
      doc.text(subtotalAmount.toFixed(2), 160, nextY, { width: 51, align: 'right' });

      doc.text('I.G.V', 60, nextY + 10);
      doc.text('S/', 150, nextY + 10);
      doc.text(igvAmount.toFixed(2), 160, nextY + 10, { width: 51, align: 'right' });

      doc.font('Helvetica-Bold');
      doc.text('TOTAL', 60, nextY + 20);
      doc.text('S/', 150, nextY + 20);
      doc.text(totalAmount.toFixed(2), 160, nextY + 20, { width: 51, align: 'right' });

      nextY += 35;
      doc.moveTo(15, nextY).lineTo(211, nextY).lineWidth(0.5).stroke('#000000');

      // Importe en letras
      nextY += 6;
      doc.font('Helvetica-Bold').fontSize(7);
      doc.text('IMPORTE EN LETRAS', 15, nextY);
      
      const centavos = Math.round((totalAmount % 1) * 100);
      const centavosStr = String(centavos).padStart(2, '0');
      const totalLetras = numeroALetras(totalAmount);
      
      doc.font('Helvetica').text(`${totalLetras} CON ${centavosStr}/100 SOLES`, 15, nextY + 9, { width: 196 });

      nextY += 28;

      if (qrBuffer) {
        doc.image(qrBuffer, 63, nextY, { width: 100 });
        nextY += 110;
      }

      doc.font('Helvetica-Bold').fontSize(8).text('¡Gracias por su preferencia!', 15, nextY, { align: 'center' });
      doc.font('Helvetica').fontSize(7).text('www.susii.com', 15, nextY + 10, { align: 'center' });

      doc.fontSize(7).fillColor('#333333').text('Representación impresa de la Factura electrónica. Consulte su documento en', 15, nextY + 24, { align: 'center', width: 196 });
      doc.font('Helvetica-Bold').text('https://consulta.susii.com', 15, nextY + 42, { align: 'center' });
    }

    doc.end();
  });
}
