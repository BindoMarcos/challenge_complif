import {
    Controller, Post, Get, Delete, Param, UseGuards,
    UploadedFile, UseInterceptors, ParseUUIDPipe, Body,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { DocumentsService } from './documents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('documents')
@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class DocumentsController {
    constructor(private readonly documentsService: DocumentsService) { }

    // ── POST /businesses/:id/documents ──────────────────────────────
    @Post('businesses/:id/documents')
    @Roles('admin')
    @UseInterceptors(
        FileInterceptor('file', {
            storage: memoryStorage(),
            limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
            fileFilter: (_, file, cb) => {
                const allowed = ['application/pdf', 'image/jpeg', 'image/png'];
                if (!allowed.includes(file.mimetype)) {
                    return cb(new Error('Solo se permiten PDF, JPG o PNG'), false);
                }
                cb(null, true);
            },
        }),
    )
    @ApiOperation({ summary: 'Subir documento a una empresa' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: { type: 'string', format: 'binary' },
                type: {
                    type: 'string',
                    enum: ['fiscal_certificate', 'registration_certificate', 'insurance_policy', 'other'],
                },
            },
            required: ['file', 'type'],
        },
    })
    async upload(
        @Param('id', ParseUUIDPipe) businessId: string,
        @UploadedFile() file: Express.Multer.File,
        @Body('type') type: string,
        @CurrentUser() user: { id: string },
    ) {
        if (!file) throw new Error('Archivo requerido');
        return this.documentsService.upload(businessId, file, type, user.id);
    }

    // ── GET /businesses/:id/documents ───────────────────────────────
    @Get('businesses/:id/documents')
    @Roles('admin', 'viewer')
    @ApiOperation({ summary: 'Listar documentos de una empresa' })
    findAll(@Param('id', ParseUUIDPipe) businessId: string) {
        return this.documentsService.findAll(businessId);
    }

    // ── GET /documents/:id/presigned-url ────────────────────────────
    @Get('documents/:id/presigned-url')
    @Roles('admin', 'viewer')
    @ApiOperation({ summary: 'Obtener URL temporal para descargar/previsualizar un documento' })
    async getPresignedUrl(@Param('id', ParseUUIDPipe) id: string) {
        const url = await this.documentsService.getPresignedUrl(id);
        return { url, expiresIn: 3600 };
    }

    // ── DELETE /documents/:id ────────────────────────────────────────
    @Delete('documents/:id')
    @Roles('admin')
    @ApiOperation({ summary: 'Eliminar un documento' })
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.documentsService.remove(id);
    }
}
