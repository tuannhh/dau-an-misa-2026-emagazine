# 05. Nội dung và luồng xử lý

## Luồng: nội dung và nguồn
- Toàn bộ chữ ở `src/noi-dung/bai.js`, khóa theo số dấu ấn 1 đến 26.
- Mỗi con số, câu trích phải có trong `nguon`. Kết quả tra cứu lưu ở `research/codex/a.json`, `b.json`; `research/doi-chieu.py` dò lại số liệu với trang nguồn.
- Kiểm thử chặn đóng gói nếu thiếu dấu ấn, thiếu ảnh hoặc thiếu nguồn.

### Cách viết một mục
- `tieu`: dấu `|` là chỗ **được phép** xuống dòng. Mỗi cụm giữa hai dấu là một khối liền, không bao giờ bị cắt giữa cụm. Cụm dài quá khoảng 22 ký tự sẽ chật trên điện thoại.
- `sapo`: câu dẫn, một hoặc hai câu, đọc riêng vẫn hiểu; không lặp lại ở `doan`.
- `doan`: thân bài, chỉ thêm ý mới. Số đã nằm ở `so` thì không nhắc lại trong `doan`.
- Từ ghép dễ bị ngắt đôi thì thêm vào danh sách `GHEP` trong `dung-trang.js`.

### Quyết định nội dung đã chốt hoặc cần nhớ
| Mục | Nội dung |
|---|---|
| 11 | Chủ dự án chốt 23/12/2026: giữ câu chung "Sản phẩm công nghệ số của MISA", không nêu tên sản phẩm. Là mục duy nhất không có nguồn |
| 3 | Hội Doanh nhân trẻ công bố 21/12/2026, lễ trao 29/12/2026. "TOP 30" theo tài liệu gốc, chưa thấy trong nguồn công khai |
| 7 | Không dùng số hạng mục của giải, không cần cho bài |
| 14 | Nguồn chỉ nói "đầu tư hệ thống DGX B300", không có số lượng nên không ghi. Lợi ích trên mô hình lấy từ NVIDIA: 8 GPU, 2,1 TB, attention gấp 2 lần DGX B200 (trang DGX B300); tới 35 lần rẻ hơn mỗi token là dòng Blackwell Ultra so với Hopper (blog Inside NVIDIA Blackwell Ultra). Phải giữ chú thích phạm vi so sánh |
| 19 | 40.090 tỷ là **lũy kế** đến 18/8/2026; riêng 2025 là 18.725 tỷ |
| 24 | Với Hà Nội chỉ có nguồn về thư cảm ơn 30/9/2026, chưa thấy tin ký kết. Ảnh 24.1c chụp ở Bắc Ninh |
| Ảnh 8.2 | Không dùng: lộ mã số thuế và tên doanh nghiệp khác |

## Luồng: nén và nhúng ảnh
1. Khai báo ở `cong-cu/danh-sach-media.mjs`: mã, tệp, gói, bề ngang tối đa.
2. `nen-media.mjs` nén mỗi ảnh ra AVIF (q52) và WebP (q74), hai cỡ (đủ cỡ, tối đa 900px), kèm ảnh mờ 20px.
3. Ghi tệp rời `cong/anh/<mã>-<băm>.<dạng>`, danh sách tên tệp `tep.json`, và gói base64 `goi-<gói>.js` chỉ dùng cho bản một tệp. Gói: mo, c1a, c1b, c2, c3, c4, ket; ảnh gói `mo` tải ngay khi mở trang.
4. Trình duyệt (`src/tai-anh.js`) thử AVIF, tải từng ảnh khi còn cách khoảng hai màn hình, chọn bản 900px hay bản lớn theo bề ngang hiển thị thật. Máy tính mạng tốt thì lúc rảnh tải nốt phần còn lại, mỗi lần 2 tấm; điện thoại hoặc bật tiết kiệm dữ liệu thì chỉ tải khi cần. Ảnh trong khung bị cắt (mở chương, hành lang ngang) phải theo dõi cả vùng chứa, vì trình duyệt không báo ảnh sắp hiện khi nó bị khung che.

Video: chưa có tư liệu. Đường đi đã sẵn: `nen-video.sh` nén dưới 4MB, khai báo trong danh sách media, trang tự dựng thẻ `<video>` tắt tiếng và chỉ phát khi trên màn hình.
