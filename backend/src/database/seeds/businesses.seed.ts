import { AppDataSource } from '../data-source';
import { Business } from '../../businesses/entities/business.entity';
import { User, UserRole } from '../../auth/entities/user.entity';
import * as bcrypt from 'bcrypt';
import { BusinessIndustry } from '../../businesses/enums/business-industry.enum';
import { BusinessStatus } from '../../businesses/enums/business-status.enum';

const COUNTRIES = ['AR', 'MX', 'BR', 'CO', 'CL', 'PE', 'UY', 'PY', 'BO', 'VE'];
const HIGH_RISK_COUNTRIES = ['IR', 'KP', 'MM', 'SY', 'CU']; // sin convenios fiscales

const BUSINESSES_DATA = [
    { name: 'TechCorp SA', taxId: '30-71234567-9', country: 'AR', industry: BusinessIndustry.TECHNOLOGY },
    { name: 'Constructora Norte', taxId: '30-82345678-1', country: 'AR', industry: BusinessIndustry.CONSTRUCTION },
    { name: 'Casino Royal SAC', taxId: '20-91234567-5', country: 'PE', industry: BusinessIndustry.CASINO },
    { name: 'FinTech Solutions', taxId: 'MX-RFC-001', country: 'MX', industry: BusinessIndustry.FINANCE },
    { name: 'Casa de Cambio Express', taxId: '30-55678901-2', country: 'AR', industry: BusinessIndustry.EXCHANGE_HOUSE },
    { name: 'Seguridad Integral Ltda', taxId: 'BR-CNPJ-001', country: 'BR', industry: BusinessIndustry.SECURITY },
    { name: 'Retail Plus SRL', taxId: '30-44567890-3', country: 'AR', industry: BusinessIndustry.RETAIL },
    { name: 'Global Logistics', taxId: 'CO-NIT-001', country: 'CO', industry: BusinessIndustry.OTHER },
    { name: 'Casino del Sur', taxId: '30-33456789-4', country: 'AR', industry: BusinessIndustry.CASINO },
    { name: 'Constructor Andino', taxId: 'CL-RUT-001', country: 'CL', industry: BusinessIndustry.CONSTRUCTION },
    { name: 'Seguridad Privada SA', taxId: '30-22345678-5', country: 'AR', industry: BusinessIndustry.SECURITY },
    { name: 'TechStart MX', taxId: 'MX-RFC-002', country: 'MX', industry: BusinessIndustry.TECHNOLOGY },
    { name: 'Finance Corp', taxId: '30-11234567-6', country: 'AR', industry: BusinessIndustry.FINANCE },
    { name: 'Casa de Cambio Central', taxId: 'UY-RUT-001', country: 'UY', industry: BusinessIndustry.EXCHANGE_HOUSE },
    { name: 'Construcciones Sur', taxId: '30-00123456-7', country: 'AR', industry: BusinessIndustry.CONSTRUCTION },
    { name: 'Data Solutions SRL', taxId: 'BR-CNPJ-002', country: 'BR', industry: BusinessIndustry.TECHNOLOGY },
    { name: 'Casino Norte SA', taxId: 'PE-RUC-001', country: 'PE', industry: BusinessIndustry.CASINO },
    { name: 'Retail Express', taxId: '30-99012345-8', country: 'AR', industry: BusinessIndustry.RETAIL },
    { name: 'Security Plus Ltda', taxId: 'CO-NIT-002', country: 'CO', industry: BusinessIndustry.SECURITY },
    { name: 'Global Finance', taxId: '30-88901234-9', country: 'AR', industry: BusinessIndustry.FINANCE },
];

export async function seedBusinesses() {
    await AppDataSource.initialize();

    // 1. Crear usuarios admin y viewer
    const userRepo = AppDataSource.getRepository(User);
    const adminUser = await userRepo.upsert({
        email: 'admin@complif.com',
        passwordHash: await bcrypt.hash('admin123', 10),
        role: UserRole.ADMIN,
        name: 'Admin User',
    },
        { conflictPaths: ['email'] }
    );
    await userRepo.upsert({
        email: 'viewer@complif.com',
        passwordHash: await bcrypt.hash('viewer123', 10),
        role: UserRole.VIEWER,
        name: 'Viewer User',
    },
        { conflictPaths: ['email'] }
    );

    // 2. Crear las 20 empresas con estados variados
    const businessRepo = AppDataSource.getRepository(Business);
    const statuses = [BusinessStatus.PENDING, BusinessStatus.IN_REVIEW, BusinessStatus.APPROVED, BusinessStatus.REJECTED];

    const adminUserEntity = await userRepo.findOneBy({ email: 'admin@complif.com' });

    for (let i = 0; i < BUSINESSES_DATA.length; i++) {
        const data = BUSINESSES_DATA[i];
        const status = statuses[i % statuses.length];
        await businessRepo.upsert(
            {
                ...data,
                taxIdType: 'CUIT',
                status,
                riskScore: Math.floor(Math.random() * 100),
                createdBy: adminUserEntity,
            },
            { conflictPaths: ['taxId'] }
        );
    }

    console.log('✅ Seed completado: 2 usuarios + 20 empresas');
    await AppDataSource.destroy();
}

seedBusinesses().catch(console.error);