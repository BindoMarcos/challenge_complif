import { WebSocketGateway, WebSocketServer, OnGatewayInit } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({ cors: { origin: '*' } })
export class NotificationsGateway implements OnGatewayInit {
    @WebSocketServer() server: Server;
    private readonly logger = new Logger(NotificationsGateway.name);

    afterInit() {
        this.logger.log('WebSocket gateway iniciado');
    }

    emitStatusChange(businessId: string, fromStatus: string, toStatus: string, businessName: string) {
        this.server.emit('business:statusChange', {
            businessId,
            fromStatus,
            toStatus,
            businessName,
            timestamp: new Date().toISOString(),
        });

        // Log estructurado
        this.logger.log(JSON.stringify({
            event: 'business:statusChange',
            businessId,
            fromStatus,
            toStatus,
            timestamp: new Date().toISOString(),
        }));
    }
}