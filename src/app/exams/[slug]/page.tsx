import { STATIC_EXAMS } from '@/lib/curriculum';
import { ExamDetailView } from './ExamDetailView';

export function generateStaticParams() {
  return STATIC_EXAMS.map((e) => ({ slug: e.slug }));
}

export default async function ExamBriefPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ExamDetailView slug={slug} />;
}
