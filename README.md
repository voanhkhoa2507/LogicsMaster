# LogiMaster – Logistics & Supply Chain Academy

> **Triết lý cốt lõi:** *"Learn the Knowledge – Practice the Skills – Simulate the Business – Prove Your Competency."*

Nền tảng đào tạo, thực hành mô phỏng và đánh giá năng lực **Logistics & Supply Chain Management** full-stack được xây dựng bằng **Next.js 15 + React 19 + TypeScript + Tailwind CSS + Firebase Cloud Firestore**, sẵn sàng deploy miễn phí trên **Vercel + GitHub**.

## Tính năng chính

1. **19 Lộ trình Nghề nghiệp (`Level 0 → Level 6`)**: 8 lộ trình cốt lõi + 11 lộ trình chuyên sâu mở rộng.
2. **Thư viện Giáo trình 3 Kỳ & Bài học 10 phần**: Phân tách **Chuẩn Quốc tế**, **Thực tiễn & Pháp luật Việt Nam (kèm ngày cập nhật)**, sơ đồ SVG tương tác, thuật ngữ EN–VI, Flashcards SM-2, ghi chú cá nhân & bookmark.
3. **9 Phòng Lab Thực hành Tương tác (3-Pane Workspace)**: Chứng từ XNK, Báo giá cước, Ocean FCL, Air Freight & TACT Breakpoint, Hải quan mô phỏng, Kho WMS, Hoạch định SCM (EOQ/SS/ROP/MRP), TMS Dispatch/OTIF và Lab Tổng hợp 3PL.
4. **7 Case Study Thực tế**: Công khai trọng số chấm điểm (Rubric), phân tích hậu quả từng lựa chọn và chấm tự luận.
5. **Trung tâm Chứng chỉ Quốc tế**: FIATA Diploma (15 modules), FIATA Higher Diploma (8 modules), IATA, ASCM (`CSCP`, `CPIM`, `CLTD`), CILT, ICC Incoterms® 2020.
6. **Trung tâm Thi thử (Exam Center)**: 10 định dạng câu hỏi song ngữ `VI | EN`, Custom Practice Builder, Simulation Mode đếm giờ tự động lưu bài, khóa AI khi đang thi thật & gợi ý Lab bù lỗ hổng.
7. **6 Công cụ Tính toán Logistics**: CBM, Chargeable Weight, Air TACT Breakpoint, Container Loading, Landed Cost & Tax, EOQ/Safety Stock/ROP.
8. **AI Learning Assistant & Roleplay Mentor**, **Cộng đồng Học thuật** & **Admin/Instructor CMS** (xuất báo cáo UTF-8 CSV).

## Tài khoản Dùng thử (Demo Accounts)

| Vai trò | Email | Mật khẩu |
| :--- | :--- | :--- |
| **Học viên (Learner)** | `learner@logimaster.vn` | `Learner@123` |
| **Giảng viên (Instructor)** | `instructor@logimaster.vn` | `Instructor@123` |
| **Quản trị viên (Admin)** | `admin@logimaster.vn` | `Admin@123` |

---

## Triển khai Miễn phí: GitHub + Firebase Cloud Firestore + Vercel ($0/tháng)

Dự án đã được cấu hình sẵn để kết nối với Firebase project **`logics-master`** và host trên **Vercel** từ repo GitHub `voanhkhoa2507/LogicsMaster`.

### 1. Thiết lập biến môi trường (Bảo mật tuyệt đối)
**KHÔNG** bao giờ commit file key Firebase (`.json`) hoặc file `.env` lên GitHub Public!

1. Vào **Firebase Console → Project Settings (`logics-master`) → Service accounts → Generate new private key**.
2. Lưu file tải về thành `firebase-service-account.json` ở thư mục gốc dự án (`D:\OneLogicsticLab`), sau đó chạy:
   ```powershell
   npm run firebase:encode-key
   ```
   Script sẽ tự động kiểm tra key, mã hóa Base64 lưu vào `.env.local` (đã gitignore) và nạp toàn bộ dữ liệu mẫu lên **Cloud Firestore** ngay lập tức!
3. Mở **Vercel → Add New Project → Import `voanhkhoa2507/LogicsMaster`**, thêm 2 biến môi trường trong **Environment Variables**:
   - `FIREBASE_SERVICE_ACCOUNT_BASE64`: dán chuỗi vừa sinh trong `.env.local` (hoặc dùng `FIREBASE_SERVICE_ACCOUNT_JSON`).
   - `JWT_SECRET`: đặt một chuỗi ngẫu nhiên dài (≥32 ký tự).
   - *(Tùy chọn)* `GEMINI_API_KEY`: nếu muốn bật trả lời LLM trực tiếp trong `/assistant`.
4. Nhấn **Deploy**! Ngay lần truy cập đầu tiên, ứng dụng cũng tự kiểm tra `_meta/seed_v1` và **tự động khởi tạo dữ liệu** vào Firestore nếu database còn trống.

### 2. Quy tắc bảo mật Firestore (`firestore.rules`)
Toàn bộ truy cập đọc/ghi dữ liệu đều đi qua server Next.js bằng **Firebase Admin SDK** (`src/lib/firebase-admin.ts`), nên `firestore.rules` khóa hoàn toàn truy cập trực tiếp từ client SDK (`allow read, write: if false;`) để bảo vệ mật khẩu băm và đáp án đề thi.

### 3. Chạy Local
```powershell
npm install --legacy-peer-deps
npm run dev
```
Mở `http://localhost:3000`. Khi chưa đặt key Firebase cục bộ, ứng dụng tự động dùng kho lưu trữ dev tại `.firebase/local-dev-store.json` (đã gitignore) để bạn phát triển và chạy `npm run verify:mvp` mượt mà.
