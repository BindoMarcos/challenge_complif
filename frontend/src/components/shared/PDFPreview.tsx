'use client';
import { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

export function PDFPreview({ url }: { url: string }) {
    const [numPages, setNumPages] = useState<number>(0);
    const [pageNumber, setPageNumber] = useState(1);

    return (
        <div className="border rounded-lg overflow-hidden">
            <Document
                file={url}
                onLoadSuccess={({ numPages }) => setNumPages(numPages)}
                loading={<div className="p-4 text-center">Cargando PDF...</div>}
                error={<div className="p-4 text-red-500">Error al cargar el PDF</div>}
            >
                <Page pageNumber={pageNumber} width={500} />
            </Document>
            {numPages > 1 && (
                <div className="flex justify-center gap-4 p-2 bg-gray-50 text-sm">
                    <button onClick={() => setPageNumber(p => Math.max(1, p - 1))} disabled={pageNumber <= 1}>‹</button>
                    <span>{pageNumber} / {numPages}</span>
                    <button onClick={() => setPageNumber(p => Math.min(numPages, p + 1))} disabled={pageNumber >= numPages}>›</button>
                </div>
            )}
        </div>
    );
}
