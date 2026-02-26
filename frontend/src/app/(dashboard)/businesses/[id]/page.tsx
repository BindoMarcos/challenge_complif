'use client';
import { useParams } from 'next/navigation';
import { BusinessDetail } from '@/components/businesses/BusinessDetail';

export default function BusinessDetailPage() {
  const params = useParams();
  const id = params.id as string;
  return <BusinessDetail id={id} />;
}
