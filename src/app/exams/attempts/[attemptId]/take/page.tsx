import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { ExamRunnerClient } from '@/components/exams/ExamRunnerClient';

export const dynamic = 'force-dynamic';

export default async function TakeExamPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const { attemptId } = await params;

  return <ExamRunnerClient attemptId={attemptId} />;
}
