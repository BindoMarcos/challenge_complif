import { Injectable } from '@nestjs/common';
import { Business } from '../businesses/entities/business.entity';
import { DocumentType } from 'src/documents/entities/document.entity';
import { BusinessIndustry } from 'src/businesses/enums/business-industry.enum';

const HIGH_RISK_COUNTRIES = new Set(['IR', 'KP', 'MM', 'SY', 'CU', 'AF', 'LY', 'SD', 'SS']);
const HIGH_RISK_INDUSTRIES = new Set([
  BusinessIndustry.CONSTRUCTION,
  BusinessIndustry.SECURITY,
  BusinessIndustry.EXCHANGE_HOUSE,
  BusinessIndustry.CASINO,
]);
const REQUIRED_DOCUMENT_TYPES = [
  DocumentType.FISCAL_CERTIFICATE,
  DocumentType.REGISTRATION_CERTIFICATE,
  DocumentType.INSURANCE_POLICY
] as const;
@Injectable()
export class RiskService {
  async calculate(business: Business): Promise<{ score: number; details: Record<string, any> }> {
    let score = 0;
    const details: Record<string, any> = {};

    // País de alto riesgo: +40 puntos
    if (HIGH_RISK_COUNTRIES.has(business.country)) {
      score += 40;
      details.country = { risk: 'high', points: 40, reason: 'País sin convenios fiscales' };
    } else {
      details.country = { risk: 'low', points: 0 };
    }

    // Industria de alto riesgo: +30 puntos
    if (HIGH_RISK_INDUSTRIES.has(business.industry)) {
      score += 30;
      details.industry = { risk: 'high', points: 30, reason: 'Industria de alto riesgo' };
    } else {
      details.industry = { risk: 'low', points: 0 };
    }

    // Documentación incompleta: +20 puntos por doc faltante (máximo 60)
    const uploadedTypes = (business.documents || []).map((d) => d.type);
    const missingDocs = REQUIRED_DOCUMENT_TYPES.filter(t => !uploadedTypes.includes(t));
    const docPoints = Math.min(missingDocs.length * 20, 60);
    score += docPoints;
    details.documentation = {
      uploaded: uploadedTypes,
      missing: missingDocs,
      points: docPoints,
    };

    // Cap a 100
    score = Math.min(score, 100);
    details.total = score;
    details.requiresManualReview = score > 70;

    return { score, details };
  }
}
