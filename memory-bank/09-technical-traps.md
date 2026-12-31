# 09. Bẫy kỹ thuật

## 1. Git Bash đổi đường dẫn khi gọi Docker
`-w /app`, `-v` bị đổi thành đường dẫn Windows. Đặt `export MSYS_NO_PATHCONV=1`.

## 2. `src/media` là điểm gắn ổ ở bản dev
Xóa cả thư mục báo `EBUSY`, Vite chạy tiếp mà không có ảnh. `nen-media.mjs` chỉ ghi đè.

## 3. `node --test <thư mục>` hỏng ở Node 24
Phải trỏ thẳng tệp: `node --test kiem-thu/noi-dung.test.js`.

## 4. Lenis hủy cuộn khi gọi `start()`
Hộp mục lục dừng Lenis. Sự kiện `close` đến sau, gọi `start()` làm mất lệnh cuộn vừa phát, bấm mục lục không đi đâu. Phải `start()` **trước** khi `scrollTo`.

## 5. NeutralToneMapping làm nền trắng thành xám
Màu trên 0,76 bị nén. Shader nền trong `the-gioi.js` nhân bù ở chế độ ban ngày.

## 6. Hạt cộng sáng rất dễ cháy trắng
96.000 hạt chồng nhau cộng bloom sẽ thành mảng trắng. Chỉnh `mo` và `bloom` trong `chang.js`, không tăng cỡ hạt.

## 7. Dựng GPU gây khựng trên điện thoại
Dựng lúc cuộn tới mục GPU làm khung hình đứng 1,8 giây (CPU giả lập chậm 4 lần). Giờ dựng sẵn lúc rảnh, còn khoảng 0,3 giây.

## 8. Google Drive chèn `desktop.ini`
Đã loại trong `.dockerignore`. Nếu tạo git thì để dữ liệu ở `D:\_git`.

## 9. Phông chữ đã cắt gọn
`src/font` chỉ chứa ký tự tiếng Việt và dấu câu thường dùng. Thêm ký tự lạ thì chạy lại `cong-cu/lam-font.mjs`.

## 10. `add_header ... always` lưu cả lỗi
Đặt `always` cho bộ nhớ đệm một năm thì trình duyệt giữ luôn phản hồi 404. Chỉ dùng `always` cho header bảo mật.

## 11. Khung ghim cao một màn hình cắt mất chữ ở màn thấp
Hành lang chỉ chạy ngang khi cao từ 600px; dưới 760px chữ tự nhỏ lại. Thử ở 1366×640 sau mỗi lần thêm chữ vào hành lang ngang hoặc cảnh ghim.

## 12. Mở thẳng `#dau-25` dừng ở mục 22
Lenis giữ chiều cao trang đo trước khi hành lang ngang giãn ra, nên chặn cuộn sớm. `cuonToi()` gọi `lenis.resize()` trước khi cuộn. Vị trí đọc khi tải lại do `main.js` tự nhớ (`scrollRestoration = 'manual'`), vì để trình duyệt tự khôi phục thì tranh chấp với `#`.

## 13. Ngón tay nhấc lên cũng phát `pointerleave`
Với cảm ứng, trình duyệt gửi `pointerleave` ngay sau `pointerup`. Xử lý chung với chuột thì thẻ ở bìa vừa hiện đã tắt. Phải kiểm `pointerType`.

## 14. Số thứ tự truyền qua `varying` bị lệch
`vMa` nội suy ra 6,9999 làm chọn nhầm ô ảnh, mảnh bị nhiễu hạt. Trong fragment shader phải làm tròn trước khi dùng.

## 15. Đặt tên biến CSS trùng nhau
`--h` là độ mở của khung ảnh, được chuyển động. Dùng lại tên này cho chiều cao linh vật thì hình phóng to gấp nhiều lần. Chiều cao linh vật là `--cao`.

## 16. Lề theo màn hình cộng với `max-width` làm chữ xếp dọc
`--le` lớn dần trên màn rộng hơn 1440px. Phần tử vừa có `padding: 0 var(--le)` vừa có `max-width` thì ở màn khoảng 2500px chỉ còn chỗ cho một từ mỗi dòng. Đặt `max-width` ở phần tử con, và luôn chụp thử ở 2560px.

## 17. `gsap.from` với ảnh đang tải
Ảnh có `opacity: 0` cho tới khi tải xong. `gsap.from(..., {opacity: 0})` lấy luôn số 0 đó làm đích nên ảnh không bao giờ hiện. Dùng `fromTo` và ghi rõ đích.

## 18. `neo` không dùng được cho phần tử nằm trong khung ghim
Vị trí `neo` đo một lần theo trang. Phần tử trong `position: sticky` đứng yên khi cuộn nên hình trôi mất. Chỉ đặt `neo` khi phần tử đó cuộn bình thường.

## 19. Nhãn GPU đè nhau trên điện thoại
Chiều cao nhãn thay đổi theo bề rộng, không đặt khoảng cách cố định. `main.js` đo từng nhãn, xếp từ trên xuống rồi đẩy ngược lên nếu hết chỗ.

## 20. Chữ nghiêng tô màu bằng `background-clip:text` bị cụt mép
Màu chỉ vẽ trong ô của từng chữ cái, mà chữ nghiêng nhô ra ngoài ô. Nới `padding` và bù bằng `margin` âm cùng cỡ (`.kd-2 .kt`).

## 21. Ảnh tải chậm làm hình nền lệch khỏi chữ
Ảnh có `alt` mà chưa có `src` được xếp như chữ, `aspect-ratio` không có tác dụng, nên trang đổi chiều cao khi ảnh về và mọi mốc cuộn sai. Ảnh đứng ngoài `khung()` phải có `display:block`. `main.js` theo dõi chiều cao trang để đo lại, nhưng đó chỉ là lưới đỡ. Kiểm bằng `node thu/on-dinh.mjs <url> 390 844`: danh sách rỗng là đạt.

## 22. Đo mốc cuộn khi máy đang bận thì báo sai
`thu/kiem.mjs tuongtac` và các lần đo tốc độ phải chạy một mình; chạy cùng lúc với kịch bản khác thì cuộn chưa tới nơi đã bị đọc kết quả.
