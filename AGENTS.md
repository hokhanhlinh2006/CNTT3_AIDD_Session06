# Quy ước dự án Đặt phòng họp

Tham chiếu giao diện: `docs/design/rooms.png` và `docs/design/my-bookings.png`.

1. **Màu chủ đạo `#b3121b`**: Tên app `"Đặt phòng họp"`, mục điều hướng đang chọn (chữ và gạch chân) và nút chính (`"Đặt phòng"`, `"Đặt phòng này"`) dùng màu `#b3121b` (chữ trắng trên nút chính); nút `"Hủy lịch"` dùng viền và chữ `#b3121b` trên nền trắng.
2. **Điều hướng 3 màn**: Thanh trên cùng gồm `"Đặt phòng họp"` bên trái và 3 mục `"Đặt phòng"`, `"Phòng họp"`, `"Lịch của tôi"`. Màn `"Đặt phòng"` sẵn có phải tiếp tục hoạt động bình thường.
3. **Trình bày bằng thẻ, không dùng bảng**: Danh sách trên màn `"Phòng họp"` và `"Lịch của tôi"` dùng lưới thẻ responsive (không dùng `<table>`), xuống dòng gọn trên màn hình nhỏ.
4. **Định dạng ngày `DD/MM/YYYY`**: Ngày hiển thị cho người dùng viết dạng `ngày/tháng/năm` (ví dụ `14/12/2026`); dữ liệu gửi qua API và lưu trong DB giữ dạng `YYYY-MM-DD`.
5. **Màn `"Phòng họp"`**: Có bộ chọn ngày (mặc định `2026-12-14`, hiển thị `14/12/2026`); mỗi thẻ phòng hiển thị tên phòng, `"Sức chứa: X người"`, các khung giờ đã đặt của ngày đang xem (hoặc `"Còn trống cả ngày"` nếu trống), và nút `"Đặt phòng này"` để chuyển sang đặt phòng đã chọn sẵn phòng và ngày đó.
6. **Không thêm, sửa, xóa phòng**: Danh sách phòng chỉ đọc từ dữ liệu sẵn có; không thêm giao diện hay API tạo, sửa hoặc xóa phòng.
7. **Một người dùng `Nam`, không đăng nhập**: Không tạo màn đăng nhập; màn `"Lịch của tôi"` lấy các lịch của `Nam` từ API/SQLite, tuyệt đối không chép dữ liệu giả trong ảnh thiết kế (như `"Ôn tập sprint"`) vào code hay DB.
8. **Thẻ trên màn `"Lịch của tôi"`**: Hiển thị tiêu đề, tên phòng, `DD/MM/YYYY · HH:mm–HH:mm`, nhãn trạng thái (`"Đã đặt"` nền xanh nhạt hoặc `"Đã hủy"` nền xám nhạt), và nút `"Hủy lịch"` chỉ hiển thị khi trạng thái là `"Đã đặt"`.
9. **Hủy lịch giữ bản ghi (không xóa)**: Khi hủy, cập nhật trạng thái thành đã hủy trong SQLite và vẫn giữ thẻ hiển thị `"Đã hủy"` sau khi tải lại trang; lịch đã hủy không còn chặn đặt trùng giờ và không tính là đang đặt trên màn `"Phòng họp"`.
10. **Xác nhận trước khi hủy**: Bấm `"Hủy lịch"` phải hỏi xác nhận bằng tiếng Việt trước khi gọi API hủy; nếu người dùng từ chối, lịch vẫn giữ trạng thái `"Đã đặt"`.
11. **Giao diện và thông báo tiếng Việt**: Mọi nhãn, trạng thái, thông báo thành công/lỗi, thông báo trống và hộp xác nhận đều dùng tiếng Việt.
