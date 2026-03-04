import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { Document } from './entities/document.entity';
import { Business } from '../businesses/entities/business.entity';
import { RiskModule } from '../risk/risk.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Document, Business]),
        RiskModule,
    ],
    controllers: [DocumentsController],
    providers: [DocumentsService],
    exports: [DocumentsService, TypeOrmModule],
})
export class DocumentsModule { }