import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { CuitValidatorService } from './cuit-validator.service';

@Module({
    imports: [HttpModule],
    providers: [CuitValidatorService],
    exports: [CuitValidatorService],
})
export class CuitValidatorModule { }