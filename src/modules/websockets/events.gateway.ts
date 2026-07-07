import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: 'http://34.122.143.204', // Pon exactamente lo que sale en tu "Origin" de la captura
    credentials: true,
  },
})
export class EventsGateway {
  @WebSocketServer()
  server: Server;

  // Cliente se une a la sala de su empresa
  @SubscribeMessage('joinCompanyRoom')
  handleJoinRoom(
    @MessageBody() companyId: number,
    @ConnectedSocket() client: Socket,
  ) {
    const roomName = `company_${companyId}`;
    client.join(roomName);
    console.log(`Client ${client.id} joined room: ${roomName}`);
  }

  // Enviar evento a toda la sala de la empresa
  emitOrderUpdated(companyId: number, orderData: any) {
    const roomName = `company_${companyId}`;
    this.server.to(roomName).emit('orderUpdated', orderData);
  }
}
