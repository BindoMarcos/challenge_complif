import { Injectable } from '@nestjs/common';
import { Business } from '../businesses/entities/business.entity';
import { DocumentType } from '../documents/entities/document.entity';
import { BusinessIndustry } from '../businesses/enums/business-industry.enum';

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

    // High risk country: +40 points
    if (HIGH_RISK_COUNTRIES.has(business.country)) {
      score += 40;
      details.country = { risk: 'high', points: 40, reason: 'Country without tax agreements' };
    } else {
      details.country = { risk: 'low', points: 0 };
    }

    // High risk industry: +30 points
    if (HIGH_RISK_INDUSTRIES.has(business.industry)) {
      score += 30;
      details.industry = { risk: 'high', points: 30, reason: 'High risk industry' };
    } else {
      details.industry = { risk: 'low', points: 0 };
    }

    // Incomplete documentation: +20 points per missing doc (maximum 60)
    const uploadedTypes = (business.documents || []).map((d) => d.type);
    const missingDocs = REQUIRED_DOCUMENT_TYPES.filter(t => !uploadedTypes.includes(t));
    const docPoints = Math.min(missingDocs.length * 20, 60);
    score += docPoints;
    details.documentation = {
      uploaded: uploadedTypes,
      missing: missingDocs,
      points: docPoints,
    };

    // Cap at 100
    score = Math.min(score, 100);
    details.total = score;
    details.requiresManualReview = score > 70;

    return { score, details };
  }
}
