# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên:Nguyễn Văn Toàn 
- **Lớp:CNTT1
- **Link repository:** https://github.com/nguyenvantoan-code/K24-CNNTT1_Frontend_DanhGiaNangLuc.git
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** `da1f847`
- **Phiên bản Node.js (gõ `node -v`):** v22.18.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API mock ở chế độ chậm (`npm run api:cham`), gắn hook `src/ai/useProductSearch_ai.js` vào trang `/products`.
2. Gõ "tieu" vào ô tìm kiếm (`search-input`) và chờ 500 ms để gửi request `GET /api/products?q=tieu` (server trả về sau 2,5 giây).
3. Ngay sau khi request "tieu" vừa gửi (chưa tới 2,5 giây), đổi từ khoá trong ô tìm kiếm sang "truyen" và chờ 500 ms để gửi request `GET /api/products?q=truyen` (server trả về sau 0,1 giây).
4. Chờ thêm khoảng 2 giây để request "tieu" hoàn tất.
```

Kết quả hiển thị:

```text
Lúc đầu danh sách cập nhật đúng các sách khớp từ khoá "truyen" (sau 0,1 giây). Tuy nhiên khoảng 2 giây sau, khi request "tieu" trả về muộn hơn, bảng bị ghi đè thành các sách khớp "tieu" dù ô tìm kiếm vẫn đang hiển thị "truyen".
```

Kết quả đúng:

```text
Danh sách phải luôn khớp với từ khoá mới nhất ("truyen"), và request cũ ("tieu") phải bị huỷ bằng AbortController ngay khi tham số thay đổi.
```

#### b) Vì sao hook hiển thị sai

Hook `useProductSearch_ai.js` không tạo `AbortController` để huỷ request trước đó trong hàm cleanup của `useEffect` và không bỏ qua phản hồi của request lỗi thời. Do đó xảy ra race condition: request gửi trước (`q=tieu`, trễ 2,5 giây) hoàn thành sau request gửi sau (`q=truyen`, trễ 0,1 giây) và ghi đè `data`/`total` bằng kết quả cũ. Ngoài ra hook còn đọc `err.message` thay vì `err.response?.data?.message` và không bỏ qua lỗi huỷ request (`CanceledError`).

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Kiểm tra và viết hook tìm kiếm sản phẩm huỷ request cũ bằng `AbortController` để tránh race condition | `src/hooks/useProductSearch.js` | Sửa | Bổ sung kiểm tra `CanceledError` / `ERR_CANCELED` / `controller.signal.aborted` trong `catch` và `finally`, đồng thời lấy `err.response?.data?.message` khi API trả lỗi 500 | Chạy kiểm thử Vitest mô phỏng độ trễ `api:cham` (`tieu` chậm, `kham` nhanh): xác nhận `signal.aborted === true` cho request `tieu` và kết quả cuối cùng khớp `kham` |
| 2 | Hỗ trợ đồng bộ URL (`useSearchParams`), debounce 500 ms và xử lý các tham số URL không hợp lệ | `src/pages/ProductListPage.jsx`, `src/context/CategoryContext.jsx` | Sửa | Phát hiện `<select data-testid="category-filter">` không giữ giá trị ban đầu khi mở thẳng `/products?category=comic` lúc API danh mục chưa tải xong, nên đã khởi tạo danh sách mặc định trong `CategoryContext` trước khi cập nhật từ `/api/categories` | Chạy kiểm thử Vitest cho URL `/products?q=truyen&category=comic&status=active&page=2`, `page=-3`, `page=999` và gõ liên tiếp `"tieu"`: tất cả 8 test đều đạt |

## Ghi chú (không tính điểm)

- **Từ khoá chỉ có khoảng trắng (`"   "`):** Dùng `.trim()` trước khi đồng bộ lên URL và gọi API; nếu sau khi `trim()` là chuỗi rỗng và URL cũng chưa có `q` thì không gọi lại API dư thừa.
- **Số trang không hợp lệ (`page=-3`, `page=0`, `page=abc`):** Hàm `parsePositivePage` chuẩn hoá các giá trị không phải số nguyên dương về `1` và cập nhật lại URL với `{ replace: true }`.
- **Số trang vượt quá tổng số trang (`page=999`):** Sau khi nhận `total` từ API, nếu `urlPage > totalPages` (với `totalPages = Math.max(1, Math.ceil(total / 8))`), tự động đưa về `totalPages` bằng `replace: true` để tránh hiển thị trang trống ngoài phạm vi.
