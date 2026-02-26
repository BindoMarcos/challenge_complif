import { Test } from '@nestjs/testing';
import { RiskService } from './risk.service';

describe('RiskService', () => {
  let service: RiskService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({ providers: [RiskService] }).compile();
    service = module.get<RiskService>(RiskService);
  });

  it('should assign 40 points for high-risk country', async () => {
    const business = { country: 'IR', industry: 'technology', documents: [] } as any;
    const { score, details } = await service.calculate(business);
    expect(details.country.points).toBe(40);
  });

  it('should assign 30 points for high-risk industry', async () => {
    const business = { country: 'AR', industry: 'casino', documents: [] } as any;
    const { score, details } = await service.calculate(business);
    expect(details.industry.points).toBe(30);
  });

  it('should add 20 points per missing document', async () => {
    const business = { country: 'AR', industry: 'technology', documents: [] } as any;
    const { details } = await service.calculate(business);
    expect(details.documentation.points).toBe(60);
  });

  it('should require manual review when score > 70', async () => {
    const business = { country: 'IR', industry: 'casino', documents: [] } as any;
    const { score, details } = await service.calculate(business);
    expect(score).toBeGreaterThan(70);
    expect(details.requiresManualReview).toBe(true);
  });

  it('should cap score at 100', async () => {
    const business = { country: 'IR', industry: 'casino', documents: [] } as any;
    const { score } = await service.calculate(business);
    expect(score).toBeLessThanOrEqual(100);
  });

  it('should reduce score when documents are uploaded', async () => {
    const business = {
      country: 'AR',
      industry: 'technology',
      documents: [{ type: 'fiscal_certificate' }, { type: 'registration_certificate' }, { type: 'insurance_policy' }],
    } as any;
    const { score, details } = await service.calculate(business);
    expect(details.documentation.points).toBe(0);
    expect(score).toBe(0);
  });
});
