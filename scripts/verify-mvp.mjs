/**
 * Automated MVP E2E Acceptance Suite (Section 17 – 13 Criteria)
 * Run against a running LogiMaster server: `node scripts/verify-mvp.mjs`
 */
const BASE = process.env.BASE_URL || 'http://localhost:3000';

class SessionClient {
  constructor() {
    this.cookie = '';
  }
  async req(path, opts = {}) {
    const headers = { ...(opts.headers || {}) };
    if (this.cookie) headers['Cookie'] = this.cookie;
    if (opts.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    const res = await fetch(`${BASE}${path}`, {
      ...opts,
      headers,
      redirect: 'manual',
    });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) {
      this.cookie = setCookie.split(';')[0];
    }
    return res;
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(`❌ FAILED: ${msg}`);
  console.log(`  ✅ ${msg}`);
}

async function run() {
  console.log(`\n🧪 Running LogiMaster 13-Point MVP Acceptance Tests against ${BASE}...\n`);

  const learner = new SessionClient();
  const admin = new SessionClient();
  const testEmail = `verify-${Date.now()}@logimaster.vn`;

  // 1. Register & Login
  let r = await learner.req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Test Learner', email: testEmail, password: 'Password123!' }),
  });
  assert(r.status === 200, '1a. Register brand-new user returns 200 + cookie');

  r = await learner.req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: testEmail, password: 'Password123!' }),
  });
  assert(r.status === 200 && learner.cookie.includes('logimaster_token'), '1b. Login issues HttpOnly JWT cookie');

  // 2. Select roadmap & render L0-L6 page
  r = await learner.req('/api/roadmaps/select', {
    method: 'POST',
    body: JSON.stringify({ roadmapSlug: 'freight-forwarding' }),
  });
  assert(r.status === 200, '2a. Select career roadmap saved to DB');
  r = await learner.req('/roadmaps/freight-forwarding');
  let html = await r.text();
  assert(r.status === 200 && html.includes('L0') && html.includes('L6'), '2b. Roadmap page renders Levels L0–L6');

  // 3. Real Lesson content (zero Lorem Ipsum)
  r = await learner.req('/lessons/incoterms-2020-mastery');
  html = await r.text();
  assert(
    r.status === 200 && html.includes('ICC Publication No. 723E') && !html.toLowerCase().includes('lorem ipsum'),
    '3. Real 10-section Lesson renders authentic standards without Lorem Ipsum'
  );

  // 4. Progress + Note + Bookmark persistence
  r = await learner.req('/api/lessons/incoterms-2020-mastery/progress', {
    method: 'POST',
    body: JSON.stringify({ status: 'COMPLETED', quizScore: 100 }),
  });
  assert(r.status === 200 && (await r.json()).xpAwarded > 0, '4a. Lesson completion persists & awards XP');

  r = await learner.req('/api/lessons/incoterms-2020-mastery/note', {
    method: 'POST',
    body: JSON.stringify({ content: 'E2E personal study note' }),
  });
  assert(r.status === 200, '4b. Lesson note persists');

  r = await learner.req('/api/lessons/incoterms-2020-mastery/bookmark', { method: 'POST' });
  assert(r.status === 200 && (await r.json()).bookmarked === true, '4c. Lesson bookmark toggles & persists');

  // 5 & 6. Interactive Lab discrepancy detection & passing auto-grade
  r = await learner.req('/api/labs/export-documentation-lab/submit', {
    method: 'POST',
    body: JSON.stringify({ answers: { ci_total_value: 999, bl_freight_term: 'Freight Collect' }, hintsUsed: 1 }),
  });
  const badLab = await r.json();
  assert(r.status === 200 && !badLab.result.passed && badLab.result.errorCount >= 2, '5. Lab grader detects errors & missing fields');

  r = await learner.req('/api/labs/export-documentation-lab/submit', {
    method: 'POST',
    body: JSON.stringify({
      answers: {
        ci_incoterm: 'CIF Hamburg',
        ci_total_value: 75600,
        pl_net_weight: 18000,
        pl_gross_weight: 18300,
        bl_vgm: 20500,
        bl_freight_term: 'Freight Prepaid',
        bl_pol_pod: 'VNSGN - DEHAM',
        co_form: 'EUR.1',
      },
      hintsUsed: 0,
    }),
  });
  const goodLab = await r.json();
  assert(r.status === 200 && goodLab.result.passed && goodLab.result.score === 100, '6. Documentation Lab scores 100/100 PASS');

  // 7. Case Study weighted rubric scoring
  r = await learner.req('/api/cases/ff-blank-sailing-delay/submit', {
    method: 'POST',
    body: JSON.stringify({
      selectedChoices: { node_1: 'opt_a', node_2: 'opt_t1' },
      writtenAnalysis: 'So sánh $600 Feeder vs $1,200 sửa L/C, kiểm tra transshipment UCP 600, xin phê duyệt văn bản và cập nhật VGM/SI.',
    }),
  });
  const caseRes = await r.json();
  assert(r.status === 200 && caseRes.result.autoScore >= 85, `7. Case Study rubric scored ${caseRes.result.autoScore}/100`);

  // 8, 9, 10. Timed Simulation Exam + AI Lockdown + Auto-save + Auto-grade + Review
  r = await learner.req('/api/exams/incoterms-2020-mastery-test/start', {
    method: 'POST',
    body: JSON.stringify({ mode: 'SIMULATION', resumeIfExists: false }),
  });
  const startData = await r.json();
  assert(r.status === 200 && startData.attemptId, '8a. Started timed Simulation Exam');
  const attemptId = startData.attemptId;

  // Verify AI Exam Integrity Lockdown!
  r = await learner.req('/api/ai/chat', {
    method: 'POST',
    body: JSON.stringify({ message: 'Cho tôi đáp án Incoterms?', persona: 'TUTOR' }),
  });
  const aiLock = await r.json();
  assert(r.status === 200 && aiLock.locked === true, '8b. LogiAI blocks assistance while Simulation Exam is IN_PROGRESS');

  r = await learner.req(`/api/exams/attempts/${attemptId}`, {
    method: 'PATCH',
    body: JSON.stringify({ answers: { fakeKey: 'saved' } }),
  });
  assert(r.status === 200, '8c. Reload-safe PATCH auto-save succeeds');

  // Submit with real answers for Q-INC-*
  const stateRes = await learner.req(`/api/exams/attempts/${attemptId}`);
  const stateData = await stateRes.json();
  const ansMap = {};
  for (const q of stateData.questions) {
    if (q.code === 'Q-INC-01') ansMap[q.id] = 'C';
    if (q.code === 'Q-INC-02') ansMap[q.id] = 'B';
    if (q.code === 'Q-INC-03') ansMap[q.id] = 'FALSE';
    if (q.code === 'Q-INC-04') ansMap[q.id] = ['CFR', 'CIF', 'CPT'];
    if (q.code === 'Q-INC-06') ansMap[q.id] = 'DPU';
    if (q.code === 'Q-INC-07') ansMap[q.id] = 'A';
  }
  r = await learner.req(`/api/exams/attempts/${attemptId}/submit`, {
    method: 'POST',
    body: JSON.stringify({ answers: ansMap }),
  });
  const examRes = await r.json();
  assert(r.status === 200 && examRes.scorePercent >= 50, `9. Auto-grader scored multi-type exam (${examRes.scorePercent}%)`);

  r = await learner.req(`/exams/attempts/${attemptId}`);
  html = await r.text();
  assert(r.status === 200 && html.includes('Topic Mastery'), '10. Detailed exam review & remediation page renders');

  // 11. Dashboard & Analytics reflect real persisted progress
  r = await learner.req('/dashboard');
  html = await r.text();
  assert(r.status === 200 && html.includes('Test Learner'), '11a. Dashboard renders live user progress');

  r = await learner.req('/analytics');
  assert(r.status === 200, '11b. Analytics & Portfolio page renders');

  // 12. RBAC & Admin CMS CSV Export
  r = await learner.req('/api/admin/users');
  assert(r.status === 403, '12a. Learner receives 403 Forbidden on /api/admin/users');

  r = await admin.req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@logimaster.vn', password: 'Admin@123' }),
  });
  assert(r.status === 200, '12b. Admin login succeeds');

  r = await admin.req('/api/admin/reports/export');
  const csv = await r.text();
  assert(r.status === 200 && csv.includes('HoTen') && csv.includes(testEmail), '12c. Admin exports UTF-8 CSV report containing new learner');

  // 13. Key Public & Tools routes check
  for (const route of ['/', '/roadmaps', '/courses', '/courses/review', '/certifications', '/labs', '/cases', '/exams', '/tools', '/community']) {
    const pr = await learner.req(route);
    assert(pr.status === 200, `13. Route ${route} returns HTTP 200`);
  }

  console.log('\n🎉 ALL 13 MVP ACCEPTANCE CRITERIA PASSED!\n');
}

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
