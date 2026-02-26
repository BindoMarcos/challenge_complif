import express from 'express';
import { validateCUIT, validateRFC, validateRUT } from './validators';

export const app = express();
app.use(express.json());

app.post('/validate', (req, res) => {
    const { taxId, type = 'CUIT' } = req.body;
    if (!taxId) return res.status(400).json({ valid: false, error: 'taxId es requerido' });

    let result;
    switch (type.toUpperCase()) {
        case 'CUIT': result = validateCUIT(taxId); break;
        case 'RFC': result = validateRFC(taxId); break;
        case 'RUT': result = validateRUT(taxId); break;
        default: result = { valid: true, formatted: taxId };
    }

    res.json(result);
});

app.get('/health', (_, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Solo iniciar el server si este archivo es el entry point
if (require.main === module) {
    app.listen(3002, () => console.log('🔍 CUIT Validator en :3002'));
}
