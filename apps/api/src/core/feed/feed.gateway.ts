import { Logger } from '@nestjs/common';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { FeedEvent } from '@prisma/client';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/feed' })
export class FeedGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(FeedGateway.name);

  handleConnection(client: Socket) {
    const districtId = client.handshake.query['district_id'] as string;
    if (districtId) {
      void client.join(districtId);
      this.logger.log(`Client joined district: ${districtId}`);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  emitToDistrict(districtId: string, event: FeedEvent): void {
    this.server.to(districtId).emit('feed:new_event', event);
  }
}
