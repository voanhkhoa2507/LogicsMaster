import { STATIC_LESSONS } from '@/lib/curriculum';
import { LessonDetailView } from './LessonDetailView';

export function generateStaticParams() {
  return STATIC_LESSONS.map((l) => ({ slug: l.slug }));
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <LessonDetailView slug={slug} />;
}
