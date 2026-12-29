import { STATIC_CERTIFICATIONS } from '@/lib/curriculum';
import { CertDetailView } from './CertDetailView';

export function generateStaticParams() {
  return STATIC_CERTIFICATIONS.map((c) => ({ slug: c.slug }));
}

export default async function CertificationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CertDetailView slug={slug} />;
}
