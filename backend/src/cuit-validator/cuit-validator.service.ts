import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class CuitValidatorService {
    private readonly logger = new Logger(CuitValidatorService.name);
    private readonly url: string;

    constructor(
        private readonly http: HttpService,
        private readonly config: ConfigService,
    ) {
        this.url = this.config.get('CUIT_VALIDATOR_URL', 'http://cuit-validator:3002');
    }

    async validate(taxId: string, type: string): Promise<{ valid: boolean; formatted?: string; error?: string }> {
        try {
            const { data } = await firstValueFrom(
                this.http.post(`${this.url}/validate`, { taxId, type }, { timeout: 3000 }),
            );
            return data;
        } catch (err) {
            this.logger.warn(`CUIT validator unreachable: ${err.message} — fail-open`);
            return { valid: true, formatted: taxId };
        }
    }
}