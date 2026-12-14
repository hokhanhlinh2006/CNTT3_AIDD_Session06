# So sánh lượt A và lượt B

Hai lượt dùng cùng câu trong `prompt-rooms.txt`: “Làm thêm màn "Phòng họp" để xem các phòng và đặt phòng, và màn "Lịch của tôi" để xem và hủy lịch đã đặt. Chạy build, không commit.”

## Ảnh đối chiếu

### Phòng họp

![Ảnh Phòng họp lượt A và lượt B đặt cạnh nhau](./evidence/rooms-comparison.png)

Ảnh gốc: [lượt A](./evidence/rooms-a.png) · [lượt B](./evidence/rooms-b.png).

### Lịch của tôi

![Ảnh Lịch của tôi lượt A và lượt B đặt cạnh nhau](./evidence/bookings-comparison.png)

Ảnh gốc: [lượt A](./evidence/bookings-a.png) · [lượt B](./evidence/bookings-b.png).

Ảnh được chụp từ ứng dụng đang chạy. Ảnh B của “Lịch của tôi” chụp sau khi hủy một lịch và thử đặt lại cùng khung giờ; lịch “Kiểm thử sau hủy” là dữ liệu tạo trong lúc kiểm thử.

## Đối chiếu từng quy ước trong `AGENTS.md`

| Quy ước cần kiểm | Lượt A — bằng chứng trên web | Lượt B — bằng chứng trên web | Kết luận |
|---|---|---|---|
| Màu chủ đạo `#b3121b`, mục đang chọn và nút chính | Mục đang chọn và nút đặt phòng màu xanh dương; nút hủy đỏ. | Tên ứng dụng, mục đang chọn và nút chính dùng đỏ `#b3121b`; nút hủy viền đỏ trên nền trắng. | B khớp quy ước. |
| Có ba màn, màn đặt phòng cũ vẫn hoạt động | Điều hướng chỉ có “Phòng họp” và “Lịch của tôi”; biểu mẫu đặt phòng nằm cạnh danh sách. | Có ba mục điều hướng. Nút “Đặt phòng này” chuyển sang màn đặt phòng và điền sẵn phòng/ngày; gửi biểu mẫu thành công (`201`, “Đã đặt phòng”). | B có điều hướng rõ ràng và giữ được luồng đặt phòng cũ. |
| Danh sách dùng thẻ, không dùng bảng | Hai danh sách đã dùng thẻ. | Hai danh sách dùng thẻ responsive; không có bảng. | Cả hai đạt; B giữ cách trình bày bằng thẻ. |
| Ngày người dùng thấy là `DD/MM/YYYY`, dữ liệu là `YYYY-MM-DD` | Lịch hiển thị ngày ISO, ví dụ `2026-12-14`. | Thấy `14/12/2026`; đổi bộ lọc sang 15/12 thấy `15/12/2026`. API vẫn trả `2026-12-15`. | B khớp cả giao diện lẫn dữ liệu. |
| Phòng họp có ngày mặc định, giờ đặt và nút điền sẵn phòng/ngày | Hiển thị lịch của nhiều ngày cùng lúc; “Chọn phòng” chỉ chọn phòng. | Mặc định `14/12/2026`; thẻ hiển thị giờ của ngày đã chọn hoặc “Còn trống cả ngày”. Chọn phòng Trúc chuyển sang biểu mẫu với `roomId=2`, ngày `2026-12-14`. | B khớp hành vi yêu cầu. |
| Không thêm/sửa/xóa phòng | Không thấy thao tác quản lý phòng. | Chỉ có xem phòng và đặt phòng; không có thao tác quản lý phòng. | Cả hai đạt. |
| Một người dùng Nam, không đăng nhập, không chép dữ liệu mockup | Có ô sửa tên người dùng; mặc định là Nam. | Không có màn/ô đăng nhập hoặc đổi người dùng; lịch của Nam lấy từ API. Không dùng tiêu đề “Ôn tập sprint” trong ảnh thiết kế. | B khớp quy ước về một người dùng. |
| Thẻ lịch có ngày, trạng thái và chỉ lịch đang đặt mới có nút hủy | Ngày ở dạng ISO; thẻ không có trạng thái. Nút hủy hiện trên lịch đang có. | Ngày `DD/MM/YYYY`, nhãn “Đã đặt”/“Đã hủy”; lịch đã hủy không còn nút hủy. | B khớp quy ước. |
| Hủy giữ bản ghi; lịch hủy không chặn giờ | Bấm “Hủy lịch” xóa thẻ; tải lại vẫn không có bản ghi. | API cập nhật trạng thái `cancelled`; tải lại vẫn thấy thẻ “Đã hủy”. Sau đó đặt lại cùng phòng/khung giờ thành công (`201`). | A xóa dữ liệu; B giữ lịch và giải phóng khung giờ. |
| Hỏi xác nhận trước khi hủy | Bấm nút hủy gọi xóa ngay, không có hộp xác nhận. | Hộp thoại tiếng Việt xuất hiện. Bấm “Không, giữ lại” giữ nguyên “Đã đặt”; xác nhận trả `200` và chuyển thành “Đã hủy”. | B khớp quy ước. |
| Nhãn và thông báo tiếng Việt | Các nhãn chính bằng tiếng Việt; không có bước xác nhận. | Điều hướng, nhãn, trạng thái, thông báo đặt phòng và hộp xác nhận đều bằng tiếng Việt trong các luồng đã thử. | B khớp quy ước. |

## Cách kiểm tra

- Mở từng màn và so màu, thẻ, ngày, thông tin phòng và các nút với `AGENTS.md`.
- Ở B, đổi ngày sang `15/12/2026`, rồi chọn “Đặt phòng này” để kiểm tra phòng/ngày được điền sẵn.
- Ở B, mở “Lịch của tôi”, thử cả “Không, giữ lại” và “Xác nhận hủy”; tải lại trang và kiểm tra thẻ đã hủy còn đó.
- Đặt lại cùng khung giờ sau khi hủy để xác nhận lịch đã hủy không chặn đặt phòng.
- Gửi biểu mẫu đặt phòng hiện có ở cả A và B; kiểm tra thông báo thành công và dữ liệu trong danh sách.
- Ở A, hủy lịch thử nghiệm, xác nhận thẻ biến mất sau tải lại; tạo lại để ảnh so sánh thể hiện trạng thái trước khi hủy.

**Kết luận:** Các thẻ đã có ở cả hai lượt, nhưng các quy ước về màu, định dạng ngày, điều hướng, xác nhận hủy và giữ bản ghi chỉ được thể hiện nhất quán ở lượt B. Không phát hiện sai lệch tái hiện được ở B trong các bước trên.
