import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const keyPath = process.argv[2] || path.join(process.cwd(), 'firebase-service-account.json');
if (!fs.existsSync(keyPath)) {
  console.error(`❌ Không tìm thấy file Service Account Key tại: ${keyPath}`);
  console.error('Hãy tải file JSON từ Firebase Console → Project Settings → Service accounts → Generate new private key,');
  console.error('lưu thành firebase-service-account.json ở thư mục gốc dự án rồi chạy lại: npm run firebase:encode-key');
  process.exit(1);
}

const raw = fs.readFileSync(keyPath, 'utf8');
const parsed = JSON.parse(raw);
if (!parsed.project_id || !parsed.private_key || !parsed.client_email) {
  console.error('❌ File JSON không hợp lệ (thiếu project_id / private_key / client_email).');
  process.exit(1);
}

const b64 = Buffer.from(JSON.stringify(parsed)).toString('base64');
const envLocalPath = path.join(process.cwd(), '.env.local');
let existing = fs.existsSync(envLocalPath) ? fs.readFileSync(envLocalPath, 'utf8') : '';
existing = existing
  .split(/\r?\n/)
  .filter((line) => line.trim() && !line.startsWith('FIREBASE_SERVICE_ACCOUNT_BASE64='))
  .join('\n');
const updated = (existing ? existing + '\n' : '') + `FIREBASE_SERVICE_ACCOUNT_BASE64="${b64}"\n`;
fs.writeFileSync(envLocalPath, updated, 'utf8');

console.log(`✅ Đã xác thực key cho project Firebase: ${parsed.project_id}`);
console.log(`✅ Đã lưu FIREBASE_SERVICE_ACCOUNT_BASE64 vào .env.local (đã gitignore an toàn).`);
console.log('🌱 Đang nạp dữ liệu mẫu lên Firebase Cloud Firestore...');
execSync('npx tsx prisma/seed.ts', { stdio: 'inherit', env: { ...process.env, FIREBASE_SERVICE_ACCOUNT_BASE64: b64 } });

console.log('\n📋 Copy giá trị FIREBASE_SERVICE_ACCOUNT_BASE64 trong file .env.local để dán vào Vercel Environment Variables.');
