import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireUser } from '@/lib/auth';
import { generateAIChatResponse, type AIPersona } from '@/lib/ai-engine';

const schema = z.object({
  message: z.string().min(1, 'Vui lòng nhập câu hỏi.').max(2000),
  persona: z.enum(['TUTOR', 'SHIPPER', 'CARRIER', 'SUPPLIER', 'CUSTOMS']).default('TUTOR'),
  history: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string() }))
    .optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Tin nhắn không hợp lệ.' }, { status: 400 });
  }

  const res = await generateAIChatResponse({
    userId: auth.user.id,
    message: parsed.data.message,
    persona: parsed.data.persona as AIPersona,
    history: parsed.data.history,
  });

  return NextResponse.json(res);
}
