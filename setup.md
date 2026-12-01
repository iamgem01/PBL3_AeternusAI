# Hướng dẫn chạy dự án SmartNotes (Windows)

## Yêu cầu

- Node.js và npm
- JDK 21 và Maven
- MongoDB đang chạy tại `mongodb://localhost:27017`
- API key Gemini để chạy chức năng AI

## Cài đặt lần đầu

Mở PowerShell tại thư mục gốc của dự án:

```powershell
npm install
npm install --prefix .\calendar-service
npm install --prefix .\notification-service
```

Hai service Java dùng Maven; `collab-service` có Maven Wrapper (`mvnw.cmd`), còn `note-service` cần Maven được cài trên máy.

## Cấu hình môi trường

Tạo hoặc cập nhật các file `.env` sau. Không đưa các giá trị bí mật vào Git.

- `user-service\.env`: bắt buộc có `MONGODB_URI`, `JWT_SECRET`, `GOOGLE_CLIENT_ID` và `GOOGLE_CLIENT_SECRET`. Có thể đặt `PORT=5000` và `FRONTEND_URL=http://localhost:3000`. Callback Google mặc định là `http://localhost:5000/api/auth/google/callback`.
- `ai-service\.env`: sao chép từ `.env.example`, đặt `GEMINI_API_KEY` hợp lệ, `PORT=3001` và `CORS_ORIGIN=http://localhost:3000`. `MONGODB_URI` có thể bỏ trống để dùng MongoDB local mặc định.
- `front-end\.env`: đặt `VITE_NOTE_SERVICE_URL=http://localhost:8082` (frontend cần biến này để gọi note service). Các URL service khác mặc định được khai báo trong ứng dụng.
- `calendar-service\.env`: có thể đặt `PORT=5003`, `MONGODB_URI=mongodb://localhost:27017/aeternus_calendar` và `FRONTEND_URL=http://localhost:3000`.
- `notification-service\.env`: có thể đặt `NOTIFICATION_PORT=5004`, `MONGODB_URI=mongodb://localhost:27017/smartnote` và `FRONTEND_URL=http://localhost:3000`.
- `collab-service\.env`: đặt `GMAIL_APP_PASSWORD` nếu cần gửi email mời cộng tác.

Nếu dùng đăng nhập Google, cấu hình OAuth client với callback URL nêu trên. Frontend chạy ở cổng 3000 như cấu hình Vite hiện tại.

## Chạy toàn bộ dự án

Đảm bảo MongoDB đang chạy, sau đó tại thư mục gốc chạy:

```powershell
npm run dev:all
```

Lệnh này khởi động frontend và cả sáu backend trong cùng cửa sổ terminal. Mở [http://localhost:3000](http://localhost:3000). Nhấn `Ctrl+C` để dừng.

## Chạy từng dịch vụ

Chạy các lệnh từ thư mục gốc, mỗi dịch vụ trong một terminal riêng:

```powershell
npm run dev:front-end
npm run dev:user-service
npm run dev:ai-service
npm run dev:note-service
npm run dev:collab-service
npm run dev:calendar-service
npm run dev:notification-service
```

Frontend cần các dịch vụ tương ứng hoạt động tại những địa chỉ mặc định sau:

| Dịch vụ | Địa chỉ |
| --- | --- |
| Frontend | `http://localhost:3000` |
| User | `http://localhost:5000` |
| AI | `http://localhost:3001` |
| Calendar | `http://localhost:5003` |
| Notification | `http://localhost:5004` |
| Note | `http://localhost:8082` |
| Collaboration / WebSocket | `http://localhost:8083` |