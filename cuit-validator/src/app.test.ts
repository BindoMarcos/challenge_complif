import request from 'supertest';
import { app } from './index';

describe('POST /validate', () => {
    it('debe retornar 400 si falta taxId', async () => {
        const res = await request(app).post('/validate').send({ type: 'CUIT' });
        expect(res.status).toBe(400);
        expect(res.body.valid).toBe(false);
        expect(res.body.error).toBeDefined();
    });

    it('debe validar CUIT inválido y retornar valid: false', async () => {
        const res = await request(app)
            .post('/validate')
            .send({ taxId: '12345', type: 'CUIT' });
        expect(res.status).toBe(200);
        expect(res.body.valid).toBe(false);
    });

    it('debe pasar tipos desconocidos como válidos (fail-open)', async () => {
        const res = await request(app)
            .post('/validate')
            .send({ taxId: 'BR-CNPJ-12345678', type: 'CNPJ' });
        expect(res.status).toBe(200);
        expect(res.body.valid).toBe(true);
    });
});

describe('GET /health', () => {
    it('debe retornar status ok', async () => {
        const res = await request(app).get('/health');
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ok');
        expect(res.body.timestamp).toBeDefined();
    });
});
