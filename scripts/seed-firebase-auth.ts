import { getAuth } from 'firebase-admin/auth';
import { getFirestoreDb } from '../src/lib/firebase-admin';

async function main() {
  const db = getFirestoreDb();
  if (!db) {
    console.error('❌ Chưa cấu hình firebase-service-account.json hoặc FIREBASE_SERVICE_ACCOUNT_BASE64.');
    process.exit(1);
  }
  const auth = getAuth();
  const now = new Date().toISOString();

  const accounts = [
    {
      email: 'admin@logimaster.vn',
      password: 'Admin@123',
      name: 'Quản trị viên Hệ thống',
      role: 'ADMIN',
      xp: 3200,
      streakDays: 21,
      studyMinutes: 2400,
      careerGoal: 'Supply Chain Manager',
      selectedRoadmapSlug: 'supply-chain-planning',
      bio: 'Quản trị nội dung, ngân hàng đề thi và hệ thống LogiMaster Academy.',
    },
    {
      email: 'instructor@logimaster.vn',
      password: 'Instructor@123',
      name: 'ThS. Nguyễn Minh Quân (Giảng viên FIATA)',
      role: 'INSTRUCTOR',
      xp: 2800,
      streakDays: 14,
      studyMinutes: 1900,
      careerGoal: 'Freight Forwarding Expert',
      selectedRoadmapSlug: 'freight-forwarding',
      bio: 'Giảng viên đào tạo Giao nhận Quốc tế, Hải quan và Quản trị Chuỗi cung ứng.',
    },
    {
      email: 'learner@logimaster.vn',
      password: 'Learner@123',
      name: 'Trần Thảo Vy',
      role: 'LEARNER',
      xp: 480,
      streakDays: 6,
      studyMinutes: 465,
      careerGoal: 'Freight Forwarding Specialist',
      selectedRoadmapSlug: 'freight-forwarding',
      bio: 'Sinh viên năm cuối ngành Logistics & Quản lý Chuỗi cung ứng – mục tiêu chinh phục FIATA Diploma.',
    },
  ];

  const uidByEmail: Record<string, string> = {};

  for (const acc of accounts) {
    let uid: string;
    try {
      const existing = await auth.getUserByEmail(acc.email);
      uid = existing.uid;
      await auth.updateUser(uid, { password: acc.password, displayName: acc.name });
    } catch {
      const created = await auth.createUser({
        email: acc.email,
        password: acc.password,
        displayName: acc.name,
        emailVerified: true,
      });
      uid = created.uid;
    }
    uidByEmail[acc.email] = uid;

    await db.collection('users').doc(uid).set(
      {
        id: uid,
        email: acc.email,
        name: acc.name,
        role: acc.role,
        active: true,
        preferredLang: 'vi',
        weeklyGoalHours: 8,
        xp: acc.xp,
        streakDays: acc.streakDays,
        studyMinutes: acc.studyMinutes,
        careerGoal: acc.careerGoal,
        selectedRoadmapSlug: acc.selectedRoadmapSlug,
        bio: acc.bio,
        lastActiveAt: now,
        createdAt: now,
        updatedAt: now,
      },
      { merge: true }
    );
    console.log(`✅ Provisioned Auth + Profile: ${acc.email} (${acc.role}) -> uid=${uid}`);
  }

  // Seed starter progress, badges & flashcards for demo learner
  const learnerUid = uidByEmail['learner@logimaster.vn'];
  if (learnerUid) {
    const lp1 = `lp_${learnerUid}_lsn_incoterms-2020-mastery`;
    await db.collection('lessonProgress').doc(lp1).set({
      id: lp1,
      userId: learnerUid,
      lessonId: 'lsn_incoterms-2020-mastery',
      status: 'COMPLETED',
      quizScore: 100,
      timeSpentMin: 28,
      completedAt: new Date(Date.now() - 10 * 86400_000).toISOString(),
      updatedAt: now,
    });
    const lp2 = `lp_${learnerUid}_lsn_ocean-freight-fcl-lcl-bl`;
    await db.collection('lessonProgress').doc(lp2).set({
      id: lp2,
      userId: learnerUid,
      lessonId: 'lsn_ocean-freight-fcl-lcl-bl',
      status: 'IN_PROGRESS',
      quizScore: null,
      timeSpentMin: 15,
      completedAt: null,
      updatedAt: now,
    });
    const bdgId = `bdg_${learnerUid}_WELCOME_VOYAGE`;
    await db.collection('userBadges').doc(bdgId).set({
      id: bdgId,
      userId: learnerUid,
      code: 'WELCOME_VOYAGE',
      titleVi: 'Khởi hành Chuỗi cung ứng',
      titleEn: 'Supply Chain Voyage Started',
      description: 'Hoàn tất thiết lập tài khoản & chọn lộ trình Freight Forwarding.',
      icon: 'Ship',
      color: '#0D9488',
      earnedAt: now,
    });
    const fcId = `fc_${learnerUid}_lsn_incoterms-2020-mastery_fca`;
    await db.collection('flashcardReviews').doc(fcId).set({
      id: fcId,
      userId: learnerUid,
      lessonId: 'lsn_incoterms-2020-mastery',
      termKey: 'FCA (Free Carrier)',
      termEn: 'FCA (Free Carrier)',
      termVi: 'Giao cho người chuyên chở',
      definition: 'Điều kiện Incoterms® 2020 khuyến nghị cho hàng container thay vì FOB.',
      easeFactor: 2.5,
      intervalDays: 1,
      repetitions: 0,
      nextReviewAt: new Date(Date.now() - 3600_000).toISOString(),
      lastReviewedAt: null,
    });
    console.log('✅ Seeded sample progress, badge & flashcard for learner@logimaster.vn');
  }

  console.log('\n🎉 Firebase Auth + Firestore SPA seed complete!');
}

main().catch((err) => {
  console.error('❌ Seed Auth failed:', err?.code || '', err?.message || err);
  process.exit(1);
});
