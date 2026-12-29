import { STATIC_ROADMAPS } from '@/lib/curriculum';
import { RoadmapDetailView } from './RoadmapDetailView';

export function generateStaticParams() {
  return STATIC_ROADMAPS.map((r) => ({ slug: r.slug }));
}

export default async function RoadmapDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <RoadmapDetailView slug={slug} />;
}
