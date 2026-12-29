import { STATIC_COURSES } from '@/lib/curriculum';
import { CourseDetailView } from './CourseDetailView';

export function generateStaticParams() {
  return STATIC_COURSES.map((c) => ({ slug: c.slug }));
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CourseDetailView slug={slug} />;
}
