'use client';
import { useState, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadDocument, getPresignedUrl, deleteDocument } from '@/lib/api/documents';
import type { Document } from '@/types';
import { useAuth } from '@/lib/hooks/useAuth';

const DOC_TYPES = [
  { value: 'fiscal_certificate', label: 'Certificado Fiscal' },
  { value: 'registration_certificate', label: 'Constancia de Inscripción' },
  { value: 'insurance_policy', label: 'Póliza de Seguro' },
];

export function DocumentUpload({ businessId, documents }: { businessId: string; documents: Document[] }) {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [docType, setDocType] = useState(DOC_TYPES[0].value);
  const [uploading, setUploading] = useState(false);

  const uploadMutation = useMutation({
    mutationFn: ({ file, type }: { file: File; type: string }) => uploadDocument(businessId, file, type),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business', businessId] });
      if (fileRef.current) fileRef.current.value = '';
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteDocument,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['business', businessId] }),
  });

  const handleUpload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await uploadMutation.mutateAsync({ file, type: docType });
    } finally {
      setUploading(false);
    }
  };

  const handlePreview = async (docId: string) => {
    try {
      const url = await getPresignedUrl(docId);
      window.open(url, '_blank');
    } catch {
      alert('Error al obtener URL de descarga');
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800">Documentación</h3>

      {/* Existing documents */}
      {documents.length > 0 ? (
        <div className="space-y-2">
          {documents.map((doc) => (
            <div key={doc.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3 border border-gray-200">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{doc.mimeType.includes('pdf') ? '📄' : '🖼️'}</span>
                <div>
                  <p className="text-sm font-medium text-gray-800">{doc.filename}</p>
                  <p className="text-xs text-gray-500">
                    {doc.type.replace('_', ' ')} · {(doc.sizeBytes / 1024).toFixed(0)} KB
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePreview(doc.id)}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  Ver
                </button>
                {isAdmin() && (
                  <button
                    onClick={() => { if (confirm('¿Eliminar documento?')) deleteMutation.mutate(doc.id); }}
                    className="text-sm text-red-500 hover:text-red-700 font-medium"
                    disabled={deleteMutation.isPending}
                  >
                    Eliminar
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-500 italic">Sin documentos cargados</p>
      )}

      {/* Upload form (admin only) */}
      {isAdmin() && (
        <div className="flex items-end gap-3 pt-2 border-t border-gray-100">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {DOC_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Archivo</label>
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="block w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 file:text-sm file:font-medium hover:file:bg-blue-100"
            />
          </div>
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {uploading ? 'Subiendo...' : 'Subir'}
          </button>
        </div>
      )}
    </div>
  );
}
