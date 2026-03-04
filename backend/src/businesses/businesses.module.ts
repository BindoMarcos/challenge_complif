import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BusinessesController } from './businesses.controller';
import { BusinessesService } from './businesses.service';
import { Business } from './entities/business.entity';
import { StatusHistory } from './entities/status-history.entity';
import { RiskModule } from '../risk/risk.module';
import { CuitValidatorModule } from '../cuit-validator/cuit-validator.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { DocumentsModule } from 'src/documents/documents.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Business, StatusHistory]),
        RiskModule,
        CuitValidatorModule,
        NotificationsModule,
        DocumentsModule
    ],
    controllers: [BusinessesController],
    providers: [BusinessesService],
    exports: [BusinessesService],
})
export class BusinessesModule { }
