# Triển khai AeternusAI trên Render

`render.yaml` tạo một Static Site cho frontend và sáu Web Service cho user,
notification, calendar, AI, note và collab. Hai service Java dùng Docker/JDK 21;
các service Node dùng Node 22. Backend dùng gói Free trong Blueprint này.
Landing page hiện tại được giữ nguyên.

## 1. Chuẩn bị

- Đưa các thay đổi này lên nhánh `master` của repository GitHub.
- Tạo MongoDB Atlas. Chuỗi kết nối phải có **tên database**, ví dụ
  `mongodb+srv://<user>:<password>@<cluster>/collaboration_notes_db?retryWrites=true&w=majority`.
  Các service dùng cùng URI này. Mã hóa ký tự đặc biệt trong mật khẩu theo URL.
  Cho phép địa chỉ outbound của các service Render trong Atlas Network Access.
  MongoDB đang chạy trên máy cá nhân không tự trở thành database trên cloud;
  dữ liệu cũ cần được chuyển riêng nếu muốn sử dụng tiếp.
- Chuẩn bị OAuth Client loại Web application của Google và khóa Gemini/Groq.
- Chuẩn bị Resend API key và địa chỉ người gửi thuộc domain đã xác minh để gửi
  thư mời. Gói Free của Render chặn SMTP; Blueprint sử dụng Resend qua HTTPS.

## 2. Tạo Blueprint

Trong Render, chọn **New → Blueprint**, kết nối repository
`iamgem01/PBL3_AeternusAI`, chọn nhánh `master`, dùng file `render.yaml`.
Kiểm tra danh sách bảy service trước khi tạo.

Nhập các biến được hỏi trong giao diện Render:

| Service | Biến | Giá trị |
| --- | --- | --- |
| user | `MONGODB_URI` | URI Atlas có tên database |
| user | `FRONTEND_URL` | Origin HTTPS của Static Site, không có dấu `/` cuối |
| user | `GOOGLE_CLIENT_ID` | OAuth client ID của Google |
| user | `GOOGLE_CLIENT_SECRET` | OAuth client secret của Google |
| AI | `GEMINI_API_KEY` | Khóa Gemini |
| AI | `GROQ_API_KEY` | Khóa Groq |
| collab | `RESEND_API_KEY` | Khóa Resend |
| collab | `EMAIL_FROM` | Địa chỉ người gửi đã xác minh với Resend |

`JWT_SECRET` được Render sinh tự động. `GROQ_MODEL` mặc định là
`openai/gpt-oss-120b`; có thể thay bằng model tài khoản Groq của bạn được phép dùng.
Không đưa các khóa bí mật vào biến `VITE_*`, source code hoặc Git.

Nếu chưa biết URL frontend khi tạo Blueprint, có thể nhập tạm
`https://pbl3-web.onrender.com`. Sau khi Render cấp URL thật cho Static Site,
**cập nhật `FRONTEND_URL` trong user-service cho khớp chính xác**, kể cả hậu tố
Render thêm vào tên. Các backend khác tham chiếu biến này qua Blueprint;
kiểm tra giá trị đã đồng bộ và redeploy các service liên quan khi thay đổi.

Các URL giữa service và sáu biến `VITE_*_SERVICE_URL` của frontend lấy tự động từ
`RENDER_EXTERNAL_URL`. Không điền `localhost` hoặc private hostname vào các biến
frontend. Frontend sử dụng HTTPS và kết nối cộng tác qua WSS.

## 3. Cấu hình Google OAuth

Trong Google Cloud Console, OAuth client Web application:

- Authorized JavaScript origins: origin HTTPS thật của frontend.
- Authorized redirect URIs:
  `https://<user-service-thật>.onrender.com/api/auth/google/callback`.

user-service tự ghép callback từ `RENDER_EXTERNAL_URL`. Nếu dùng domain riêng,
đặt thêm `GOOGLE_CALLBACK_URL` với callback đầy đủ và đăng ký chính xác URL đó
trong Google. Thêm tài khoản thử nghiệm vào OAuth consent screen nếu ứng dụng
đang ở chế độ Testing.

## 4. Build và kiểm tra

Blueprint đã cấu hình các lệnh build/start, cổng `PORT`, health check `/health`,
CORS theo `FRONTEND_URL`, cookie production `Secure; HttpOnly; SameSite=None`,
Docker context riêng cho Java và frontend SPA rewrite về `/index.html`.

Frontend build tại root repository bằng:

```sh
npm ci --workspace=front-end --include=dev
npm run build --workspace=front-end
```

Thư mục publish: `front-end/dist`. `VITE_BASE_PATH=/` trên Render; workflow
GitHub Pages vẫn truyền base `/PBL3_AeternusAI/` riêng. Ví dụ biến public nằm
trong `front-end/.env.production.example`; đây là mẫu, không phải file bí mật.

Sau khi tất cả service báo Live:

1. Mở `/health` của từng backend và xem log nếu chưa trả HTTP 200.
2. Mở frontend, đăng ký/đăng nhập bằng email rồi thử đăng nhập Google.
3. Tạo, sửa, tải lại một note; kiểm tra lưu và cộng tác giữa hai tab.
4. Kiểm tra calendar, thông báo, AI và gửi một thư mời thử của chính bạn.
5. Tải lại trực tiếp URL editor để kiểm tra SPA rewrite.

Nếu nhận lỗi CORS/đăng nhập, kiểm tra `FRONTEND_URL` trước. Nếu thấy URL localhost
trong Network, kiểm tra biến `VITE_*` rồi build lại frontend: Vite nhúng biến
môi trường lúc build. Trình duyệt chặn cookie bên thứ ba có thể ảnh hưởng đăng
nhập giữa hai domain; cấu hình domain riêng phù hợp nếu cần.

## Giới hạn và chạy local

Backend Free có thể ngủ khi không có lưu lượng, khởi động lại chậm và dùng chung
hạn mức tài khoản. Lịch nhắc chạy trong tiến trình sẽ không hoạt động liên tục
khi service ngủ. WebSocket cũng cần kết nối lại khi service khởi động lại.
Gói này phù hợp demo; cần service luôn chạy cho lịch nhắc ổn định.

Filesystem trên service không phải nơi lưu dữ liệu bền vững. Lưu dữ liệu trong
Atlas và dịch vụ lưu trữ phù hợp. Không copy `.env` local vào image Docker;
nhập secrets bằng Render Environment. Khi chạy local, các URL/port mặc định cũ
vẫn dùng được. `collab-service/.env.example` có mẫu SMTP local; trên Render giữ
`EMAIL_PROVIDER=resend`.

Các kiểm tra local không thay thế lần triển khai thật: cần tài khoản Render,
Atlas và các khóa của bạn để hoàn tất. Blueprint không tự chuyển dữ liệu local.

Tài liệu nền tảng: [Render Blueprints](https://render.com/docs/blueprint-spec),
[Free services](https://render.com/docs/free),
[WebSocket](https://render.com/docs/websocket),
[Resend API](https://resend.com/docs/api-reference/emails/send-email).
