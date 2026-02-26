import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { BusinessesModule } from './businesses/businesses.module';
import { DocumentsModule } from './documents/documents.module';
import { RiskModule } from './risk/risk.module';
import { NotificationsModule } from './notifications/notifications.module';
import { CuitValidatorModule } from './cuit-validator/cuit-validator.module';
import { SignaturesModule } from './signatures/signatures.module';

@Module({
    imports: [
        // Config global (disponible en todos los módulos)
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
        }),

        // TypeORM conectado a PostgreSQL
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                type: 'postgres',
                url: config.get<string>('DATABASE_URL'),
                entities: [__dirname + '/**/*.entity{.ts,.js}'],
                migrations: [__dirname + '/database/migrations/*{.ts,.js}'],
                synchronize: false,
                logging: config.get('NODE_ENV') === 'development',
                ssl: config.get('NODE_ENV') === 'production'
                    ? { rejectUnauthorized: false }
                    : false,
            }),
        }),

        AuthModule,
        BusinessesModule,
        DocumentsModule,
        RiskModule,
        NotificationsModule,
        CuitValidatorModule,
        SignaturesModule,
    ],
})
export class AppModule { }
