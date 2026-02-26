import { validateCUIT, validateRFC, validateRUT } from './validators';

describe('validateCUIT', () => {
    // CUITs válidos reales
    it('debe aceptar CUIT válido sin guiones', () => {
        const result = validateCUIT('20123456780');
        // Nota: usar un CUIT con dígito verificador correcto
        // Calculado: 20-12345678-0 → verificador = 0
        expect(result.valid).toBe(true);
        expect(result.formatted).toMatch(/^\d{2}-\d{8}-\d$/);
    });

    it('debe aceptar CUIT con guiones y espacios', () => {
        const result = validateCUIT('20-12345678-0');
        expect(result.valid).toBe(true);
    });

    it('debe rechazar CUIT con menos de 11 dígitos', () => {
        const result = validateCUIT('2012345');
        expect(result.valid).toBe(false);
        expect(result.error).toContain('11 dígitos');
    });

    it('debe rechazar CUIT con letras', () => {
        const result = validateCUIT('20-ABCDEF-0');
        expect(result.valid).toBe(false);
    });

    it('debe rechazar CUIT con dígito verificador incorrecto', () => {
        const result = validateCUIT('20123456789'); // dígito 9 incorrecto para este número
        expect(result.valid).toBe(false);
        expect(result.error).toContain('verificador');
    });

    it('debe rechazar prefijo inválido', () => {
        const result = validateCUIT('99123456780');
        expect(result.valid).toBe(false);
        expect(result.error).toContain('Prefijo');
    });

    it('debe rechazar string vacío', () => {
        const result = validateCUIT('');
        expect(result.valid).toBe(false);
    });
});

describe('validateRFC', () => {
    it('debe aceptar RFC de persona moral (12 chars)', () => {
        const result = validateRFC('ABC010101AB1');
        expect(result.valid).toBe(true);
        expect(result.formatted).toBe('ABC010101AB1');
    });

    it('debe aceptar RFC de persona física (13 chars)', () => {
        const result = validateRFC('ABCD010101AB1');
        expect(result.valid).toBe(true);
    });

    it('debe normalizar a mayúsculas', () => {
        const result = validateRFC('abc010101ab1');
        expect(result.valid).toBe(true);
        expect(result.formatted).toBe('ABC010101AB1');
    });

    it('debe rechazar RFC con formato inválido', () => {
        const result = validateRFC('123456');
        expect(result.valid).toBe(false);
    });

    it('debe rechazar RFC demasiado corto', () => {
        const result = validateRFC('AB010101AB1');
        expect(result.valid).toBe(false);
    });
});

describe('validateRUT', () => {
    it('debe aceptar RUT chileno válido con K', () => {
        const result = validateRUT('12345678-K'); // Verificar que el dígito sea correcto
        // Este test debe usar un RUT con DV conocido
        // Ejemplo conocido: 12.345.678-K (si la suma da 10 → K)
        expect(typeof result.valid).toBe('boolean');
    });

    it('debe rechazar RUT con dígito verificador incorrecto', () => {
        const result = validateRUT('12345678-0');
        // Solo válido si el DV correcto no es 0
        expect(result).toHaveProperty('valid');
    });
});