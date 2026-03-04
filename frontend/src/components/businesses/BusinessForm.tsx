'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateBusiness } from '@/lib/hooks/useBusinesses';
import { useRouter } from 'next/navigation';

const schema = z.object({
    name: z.string().min(2, 'Mínimo 2 caracteres').max(255),
    taxId: z.string().min(1, 'Requerido'),
    taxIdType: z.enum(['CUIT', 'RFC', 'RUT', 'NIF']),
    country: z.string().length(2, 'Código de 2 letras'),
    industry: z.enum(['construction', 'security', 'exchange_house', 'casino', 'technology', 'finance', 'retail', 'other']),
    // Documentos (opcionales)
    fiscal_certificate: z.instanceof(File).optional(),
    registration_certificate: z.instanceof(File).optional(),
    insurance_policy: z.instanceof(File).optional(),
});

type FormData = z.infer<typeof schema>;

export function BusinessForm() {
    const router = useRouter();
    const { mutateAsync, isPending } = useCreateBusiness();
    const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
        resolver: zodResolver(schema),
    });

    const onSubmit = async (data: FormData) => {
        const formData = new FormData();
        formData.append('name', data.name);
        formData.append('taxId', data.taxId);
        formData.append('taxIdType', data.taxIdType);
        formData.append('country', data.country);
        formData.append('industry', data.industry);
        if (data.fiscal_certificate) formData.append('fiscal_certificate', data.fiscal_certificate);
        if (data.registration_certificate) formData.append('registration_certificate', data.registration_certificate);
        if (data.insurance_policy) formData.append('insurance_policy', data.insurance_policy);

        try {
            const business = await mutateAsync(formData);
            router.push(`/businesses/${business.id}`);
        } catch (err: any) {
            alert(err.response?.data?.message || 'Error al crear empresa');
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
            {/* Datos básicos */}
            <div className="space-y-4">
                <h2 className="text-lg font-semibold">Datos básicos</h2>

                <div>
                    <label className="block text-sm font-medium mb-1">Nombre de la empresa *</label>
                    <input {...register('name')} className="input w-full" placeholder="TechCorp SA" />
                    {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Tipo de ID fiscal *</label>
                        <select {...register('taxIdType')} className="input w-full">
                            <option value="CUIT">CUIT (Argentina)</option>
                            <option value="RFC">RFC (México)</option>
                            <option value="RUT">RUT (Chile/Uruguay)</option>
                            <option value="NIF">NIF (España)</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">ID Fiscal *</label>
                        <input {...register('taxId')} className="input w-full" placeholder="30-71234567-9" />
                        {errors.taxId && <p className="text-red-500 text-sm mt-1">{errors.taxId.message}</p>}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">País *</label>
                        <input {...register('country')} className="input w-full" placeholder="AR" maxLength={2} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Industria *</label>
                        <select {...register('industry')} className="input w-full">
                            <option value="technology">Tecnología</option>
                            <option value="finance">Finanzas</option>
                            <option value="construction">Construcción</option>
                            <option value="security">Seguridad</option>
                            <option value="exchange_house">Casa de Cambio</option>
                            <option value="casino">Casino</option>
                            <option value="retail">Retail</option>
                            <option value="other">Otro</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Documentos */}
            <div className="space-y-4">
                <h2 className="text-lg font-semibold">Documentación</h2>
                {[
                    { field: 'fiscal_certificate', label: 'Certificado Fiscal' },
                    { field: 'registration_certificate', label: 'Constancia de Inscripción' },
                    { field: 'insurance_policy', label: 'Póliza de Seguro' },
                ].map(({ field, label }) => (
                    <div key={field}>
                        <label className="block text-sm font-medium mb-1">{label}</label>
                        <input
                            type="file"
                            accept=".pdf,.jpg,.png"
                            onChange={(e) => {
                                if (e.target.files?.[0]) {
                                    setValue(field as keyof FormData, e.target.files[0]);
                                }
                            }}
                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-blue-50 file:text-blue-700"
                        />
                    </div>
                ))}
            </div>

            <button type="submit" disabled={isPending} className="btn-primary w-full">
                {isPending ? 'Creando empresa...' : 'Crear empresa'}
            </button>
        </form>
    );
}