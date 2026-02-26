import { Injectable } from '@nestjs/common';
import { NotificationsGateway } from './notifications.gateway';

@Injectable()
export class NotificationsService {
    constructor(private readonly gateway: NotificationsGateway) { }

    notifyStatusChange(
        businessId: string,
        fromStatus: string,
        toStatus: string,
        businessName?: string,
    ) {
        this.gateway.emitStatusChange(businessId, fromStatus, toStatus, businessName ?? '');
    }
}