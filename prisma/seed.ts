import { runFullSeed } from '../src/lib/db';

async function main() {
  console.log('🚀 Seeding LogiMaster database (Firebase Cloud Firestore / Local dev store)...');
  const res = await runFullSeed(true);
  console.log(`✅ Backend: ${res.backend}`);
  for (const [col, count] of Object.entries(res.counts)) {
    console.log(`   - ${col}: ${count} docs`);
  }
  console.log('🎉 Seed complete!');
  console.log('   Demo accounts:');
  console.log('   - Learner:    learner@logimaster.vn / Learner@123');
  console.log('   - Instructor: instructor@logimaster.vn / Instructor@123');
  console.log('   - Admin:      admin@logimaster.vn / Admin@123');
}

main().catch((err) => {
  console.error('❌ Seed error:', err);
  process.exit(1);
});
