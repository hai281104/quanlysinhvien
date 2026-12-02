# Backend cổng tra cứu mã số sinh viên

API chạy bằng Node.js và kết nối MySQL của WampServer qua `mysql2`. Địa chỉ mặc định là `http://127.0.0.1:3100`. Mở `/api/health` để kiểm tra kết nối từ API đến database.

## Chạy trên WampServer

1. Bật dịch vụ MySQL của WampServer. Cấu hình mặc định dùng `127.0.0.1:3306`.
2. Tại thư mục dự án, dùng Node.js từ 22.9 và chạy các lệnh sau trong PowerShell.

   ```powershell
   npm ci
   npm run db:setup
   npm run account -- admin admin
   npm start
   ```

   Lệnh `account` yêu cầu nhập kín mật khẩu. Trên máy đã cài portal, dùng `npm start` khi cần khởi động lại API. Chạy lại `npm run account -- admin admin` sẽ đặt lại mật khẩu của quản trị viên và kết thúc các phiên đăng nhập cũ.

3. Kiểm tra từ một cửa sổ PowerShell khác.

   ```powershell
   Invoke-RestMethod 'http://127.0.0.1:3100/api/health'
   Invoke-RestMethod 'http://127.0.0.1:3100/api/students/search?q=SV'
   ```

Khi cài lần đầu, `db:setup` dùng tài khoản MySQL `root` của WAMP để tạo database `tracuusv`, tạo tài khoản ứng dụng `portal_sv_app` và lưu mật khẩu ngẫu nhiên vào `.env`. Nếu MySQL yêu cầu mật khẩu quản trị, đặt `PORTAL_SETUP_PASSWORD` trong môi trường của terminal trước khi chạy. Có thể đổi tên tài khoản cài đặt qua `PORTAL_SETUP_USER`. Ứng dụng dùng quyền SELECT, INSERT, UPDATE và DELETE trên riêng database này. Lệnh thiết lập có thể chạy lại.

Các biến trong `.env.example` mô tả cấu hình kết nối. Nếu tự tạo `.env` trước khi cài, điền `PORTAL_DB_PASSWORD`. Để đổi cổng HTTP, đặt `PORTAL_PORT` rồi khởi động lại Node.js.

## Dữ liệu

`dbtracuumssv.sql` là bản xuất cấu trúc của SQL Server. Bản dành cho WAMP nằm ở `database/schema.sql`, gồm khoa, ngành, giảng viên, lớp, sinh viên, tài khoản và bảng lưu phiên. Các bảng điểm, lịch học và lịch thi trong bản gốc nằm ngoài phần tra cứu hồ sơ này.

Database mới có danh sách sinh viên trống. Admin tạo lần lượt **khoa → ngành → lớp → sinh viên**. Tạo sinh viên đồng thời tạo tài khoản có tên đăng nhập là MSSV. Trường `mssv` nhận chuỗi để giữ các số 0 đầu. Sửa MSSV cập nhật cả tên đăng nhập. Xóa sinh viên đồng thời thu hồi tài khoản và các phiên của sinh viên đó.

## API

Tiền tố của các đường dẫn dưới đây là `/api`. Gửi dữ liệu dạng JSON với `Content-Type: application/json`. Kết quả thành công nằm trong `data`. Lỗi trả về `error.message` bằng tiếng Việt và `error.field` khi xác định được trường cần sửa.

| Quyền | Phương thức và đường dẫn | Mục đích |
| --- | --- | --- |
| Khách | `GET /students/search?q=...&page=1&per_page=20` | Tìm theo một phần MSSV hoặc họ tên, từ 2 đến 100 ký tự, tối đa 25 kết quả mỗi trang |
| Khách | `POST /auth/login` | Nhận `username` (MSSV hoặc tên admin) và `password` |
| Mọi người | `GET /auth/me` | Lấy thông tin phiên, trả về `data: null` khi chưa đăng nhập |
| Đã đăng nhập | `POST /auth/password` | Đổi mật khẩu với `current_password` và `new_password` |
| Đã đăng nhập | `POST /auth/logout` | Kết thúc phiên, trả HTTP 204 |
| Sinh viên | `GET /me` | Xem hồ sơ cá nhân theo danh tính trong phiên |
| Admin | `GET /admin/{resource}`, `GET /admin/{resource}/{id}` | Xem danh sách hoặc chi tiết, danh sách hỗ trợ `q`, `page`, `per_page` (tối đa 100) |
| Admin | `POST /admin/{resource}` | Tạo bản ghi, trả HTTP 201 và bản ghi vừa tạo |
| Admin | `PATCH /admin/{resource}/{id}` | Cập nhật những trường được gửi |
| Admin | `DELETE /admin/{resource}/{id}` | Xóa bản ghi, trả HTTP 204 hoặc 409 nếu đang được tham chiếu |
| Admin | `POST /admin/students/{id}/password` | Cấp lại mật khẩu qua trường `password`, thu hồi phiên cũ và yêu cầu sinh viên đổi mật khẩu |

Tra cứu của khách trả `items`, `total`, `page` và `per_page`. Mỗi kết quả chỉ chứa MSSV, họ tên, mã và tên lớp, ngành, khoa. Ngày sinh, giấy tờ, địa chỉ và thông tin liên hệ nằm trong hồ sơ dành cho sinh viên đó và admin.

### Kết nối form đăng nhập

Frontend chạy cùng origin với API hoặc dùng dev proxy chuyển tiếp `/api` sang `http://127.0.0.1:3100`. Ví dụ đăng nhập từ form dùng `fetch` như sau.

```js
async function login(username, password) {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({username, password}),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error.message);
  return result.data;
}
```

Trình duyệt nhận cookie phiên HttpOnly. Phản hồi đăng nhập chứa `role` (`admin` hoặc `student`), `student_id`, `csrf_token` và `must_change_password`. Gửi `X-CSRF-Token` với token hiện tại cho các thao tác ghi sau đăng nhập, kể cả đăng xuất. Khi `must_change_password` là `true`, gọi API đổi mật khẩu trước khi mở hồ sơ hoặc chức năng quản trị. Sau khi đổi, sử dụng cookie và token mới. Phiên có hiệu lực 8 giờ, tài khoản tạm khóa 15 phút sau 5 lần nhập sai liên tiếp.

### Dữ liệu khi thêm bản ghi

| `resource` | Các trường bắt buộc cho POST |
| --- | --- |
| `faculties` | `ma_khoa`, `ten_khoa` |
| `majors` | `ma_nganh`, `ten_nganh`, `khoa_id` |
| `classes` | `ma_lop`, `ten_lop`, `nganh_id`, `khoa_hoc` |
| `students` | `mssv`, `ho_ten`, `ngay_sinh` (YYYY-MM-DD), `gioi_tinh` (Nam, Nữ, Khác), `lop_id`, `password` |

Mật khẩu có ít nhất 10 ký tự, tối đa 72 byte UTF-8. Các trường hồ sơ tùy chọn như `email_truong`, `so_dien_thoai` và `dia_chi_thuong_tru` dùng tên cột trong `database/schema.sql`. MSSV, CCCD và email trường phải duy nhất nếu có giá trị.

## Frontend

Giao diện web nằm trong thư mục `frontend/` (React + TypeScript + Vite + Tailwind CSS), cấu hình dev proxy chuyển tiếp `/api` sang `http://127.0.0.1:3100`.

```powershell
# Cài đặt gói phụ thuộc frontend (chạy lần đầu)
npm --prefix frontend ci

# Chạy dev server tại http://127.0.0.1:5173 (cần chạy backend `npm start` song song)
npm run frontend:dev

# Build production
npm run frontend:build
```

Các màn hình chính:
- `/` — Tra cứu công khai theo MSSV hoặc họ tên (khách)
- `/login` — Đăng nhập sinh viên (MSSV) hoặc quản trị viên
- `/change-password` — Đổi mật khẩu (tự động điều hướng khi tài khoản bắt buộc đổi mật khẩu)
- `/me` — Xem hồ sơ cá nhân đầy đủ của sinh viên
- `/admin` — Bảng điều khiển quản trị: Tổng quan, Khoa, Ngành, Lớp học và Sinh viên (thêm/sửa/xóa, xem chi tiết, cấp lại mật khẩu)

## Kiểm thử HTTP

Với API đang chạy, đặt `PORTAL_TEST_BASE_URL` (ví dụ `http://127.0.0.1:3100/api`), `PORTAL_TEST_ADMIN` và `PORTAL_TEST_PASSWORD` cho một admin đã đổi mật khẩu. Chạy `npm run test:smoke`. Bài kiểm thử tạo dữ liệu riêng qua API, kiểm tra phân quyền, tra cứu, phiên và CRUD rồi dọn các bản ghi vừa tạo.
