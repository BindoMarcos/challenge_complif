export function validateCUIT(cuit: string): { valid: boolean; formatted?: string; error?: string } {
    const clean = cuit.replace(/[-\s]/g, '');

    if (!/^\d{11}$/.test(clean)) {
        return { valid: false, error: 'CUIT debe tener exactamente 11 dígitos numéricos' };
    }

    const digits = clean.split('').map(Number);
    const prefixes = ['20', '23', '24', '27', '30', '33', '34'];
    const prefix = clean.slice(0, 2);
    if (!prefixes.includes(prefix)) {
        return { valid: false, error: `Prefijo de CUIT inválido: ${prefix}` };
    }

    const multipliers = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
    const sum = multipliers.reduce((acc, m, i) => acc + m * digits[i], 0);
    const remainder = sum % 11;
    const verifier = remainder === 0 ? 0 : remainder === 1 ? 9 : 11 - remainder;

    if (digits[10] !== verifier) {
        return { valid: false, error: 'Dígito verificador inválido' };
    }

    const formatted = `${clean.slice(0, 2)}-${clean.slice(2, 10)}-${clean.slice(10)}`;
    return { valid: true, formatted };
}

export function validateRFC(rfc: string): { valid: boolean; formatted?: string; error?: string } {
    const clean = rfc.replace(/\s/g, '').toUpperCase();
    // Personas morales: 3 letras + 6 dígitos + 3 alfanuméricos = 12 chars
    // Personas físicas: 4 letras + 6 dígitos + 3 alfanuméricos = 13 chars
    const rfcRegex = /^([A-Z&Ñ]{3,4})(\d{6})([A-Z\d]{3})$/;
    if (!rfcRegex.test(clean)) {
        return { valid: false, error: 'Formato RFC inválido (debe tener 12 o 13 caracteres)' };
    }
    return { valid: true, formatted: clean };
}

export function validateRUT(rut: string): { valid: boolean; formatted?: string; error?: string } {
    // RUT chileno: 8 dígitos + dígito verificador (puede ser K)
    const clean = rut.replace(/[.\-\s]/g, '').toUpperCase();
    if (!/^\d{7,8}[0-9K]$/.test(clean)) {
        return { valid: false, error: 'Formato RUT inválido' };
    }
    const body = clean.slice(0, -1);
    const dv = clean.slice(-1);
    let sum = 0;
    let factor = 2;
    for (let i = body.length - 1; i >= 0; i--) {
        sum += parseInt(body[i]) * factor;
        factor = factor === 7 ? 2 : factor + 1;
    }
    const expectedDv = 11 - (sum % 11);
    const expectedDvStr = expectedDv === 11 ? '0' : expectedDv === 10 ? 'K' : String(expectedDv);
    if (dv !== expectedDvStr) {
        return { valid: false, error: 'Dígito verificador RUT inválido' };
    }
    return { valid: true, formatted: `${body}-${dv}` };
}