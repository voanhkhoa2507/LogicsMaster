import { STATIC_CASES } from '@/lib/curriculum';
import { CaseDetailView } from './CaseDetailView';

export function generateStaticParams() {
  return STATIC_CASES.map((c) => ({ slug: c.slug }));
}

export default async function CaseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CaseDetailView slug={slug} />;
}
