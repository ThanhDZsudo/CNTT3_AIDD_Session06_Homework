# Quy ước dự án Đặt phòng họp

Tham chiếu bố cục và phong cách hiển thị từ `docs/design/rooms.png` và `docs/design/my-bookings.png` (chỉ tham chiếu giao diện, không chép dữ liệu giả từ ảnh).

## Các quyết định bắt buộc

1. **Màu chủ đạo `#b3121b`:** Tên ứng dụng `"Đặt phòng họp"` trên header, nút chính (`"Đặt phòng"`, `"Đặt phòng này"` nền `#b3121b` chữ trắng), mục điều hướng đang chọn (chữ và gạch chân `#b3121b`), và nút `"Hủy lịch"` (nền trắng, viền và chữ `#b3121b`) đều dùng màu đỏ `#b3121b`.
2. **Định dạng ngày `dd/mm/yyyy` khi hiển thị, `YYYY-MM-DD` trong dữ liệu:** Mọi ngày hiển thị cho người dùng viết đúng dạng `dd/mm/yyyy` (ví dụ `14/12/2026`, không thêm thứ); API và SQLite vẫn lưu và trao đổi dạng `YYYY-MM-DD` (ví dụ `2026-12-14`).
3. **Trình bày danh sách bằng thẻ (card), không dùng `<table>`:** Cả màn `"Phòng họp"` và `"Lịch của tôi"` dùng lưới thẻ bo góc có viền mảnh, không dùng phần tử `<table>`, tự xuống dòng trên màn hình điện thoại (390px) không bị tràn ngang.
4. **Thanh điều hướng 3 mục và giữ nguyên màn `"Đặt phòng"`:** Header trên cùng gồm `"Đặt phòng họp"` bên trái và 3 mục `"Đặt phòng"`, `"Phòng họp"`, `"Lịch của tôi"`. Màn `"Đặt phòng"` giữ đầy đủ chức năng đặt phòng hiện có.
5. **Màn `"Phòng họp"` xem tình trạng theo ngày và chọn nhanh để đặt:** Đầu màn hình có bộ chọn ngày hiển thị dạng `Ngày: dd/mm/yyyy` (mặc định `2026-12-14`, cho đổi ngày để xem). Mỗi thẻ phòng hiển thị: tên phòng, `Sức chứa: X người`, các khung giờ đã đặt trong ngày đó dạng `HH:MM–HH:MM đã đặt` (hoặc `Còn trống cả ngày` nếu chưa có lịch hoạt động), và nút `"Đặt phòng này"` — bấm vào sẽ chuyển sang màn `"Đặt phòng"` với phòng và ngày đang xem được điền sẵn.
6. **Hủy mềm — đổi trạng thái thành `"Đã hủy"`, không xóa dòng:** Hủy lịch chỉ cập nhật trạng thái trong SQLite (không xóa bản ghi). Trên `"Lịch của tôi"`, mỗi thẻ hiển thị tiêu đề, tên phòng, `dd/mm/yyyy · HH:MM–HH:MM`, nhãn trạng thái xanh nhạt `"Đã đặt"` kèm nút `"Hủy lịch"`; sau khi hủy (kể cả khi tải lại trang), thẻ vẫn giữ nguyên với nhãn xám nhạt `"Đã hủy"` và không còn nút `"Hủy lịch"`. Lịch đã hủy không tính là đang chiếm phòng (không hiện đã đặt trên `"Phòng họp"` và không chặn đặt trùng giờ).
7. **Hỏi xác nhận trước khi hủy lịch:** Khi bấm `"Hủy lịch"`, phải hiện bước xác nhận bằng tiếng Việt trước khi gửi yêu cầu hủy. Chọn hủy bỏ/không đồng ý thì giữ nguyên trạng thái `"Đã đặt"`; chỉ đổi sang `"Đã hủy"` khi người dùng xác nhận.
8. **Giao diện và thông báo hoàn toàn bằng tiếng Việt:** Mọi nhãn, nút, hộp thoại xác nhận, trạng thái rỗng, thông báo thành công và thông báo lỗi (cả frontend và API) đều dùng tiếng Việt.
9. **Không thêm, sửa, xóa phòng họp:** Ứng dụng chỉ hiển thị danh sách phòng để xem và đặt; không thêm giao diện hay API tạo mới, chỉnh sửa hoặc xóa phòng.
10. **Một người dùng duy nhất (`Nam`), không đăng nhập, không chép dữ liệu mockup:** Màn `"Lịch của tôi"` chỉ hiển thị các lịch của `Nam` (`owner = 'Nam'`) từ SQLite (không hiện lịch của người khác như `Hà`). Không tạo đăng nhập/đăng xuất/đổi người dùng. Không đưa tên hay lịch giả từ ảnh `docs/design/` (ví dụ `"Ôn tập sprint"`) vào code hay dữ liệu mẫu.
