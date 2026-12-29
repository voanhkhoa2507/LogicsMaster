import { STATIC_LABS } from '@/lib/curriculum';
import { LabDetailView } from './LabDetailView';

export function generateStaticParams() {
  return STATIC_LABS.map((l) => ({ slug: l.slug }));
}

export default async function LabDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <LabDetailView slug={slug} />;
}
