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
| Danh sách | Theo tài liệu cập nhật 31/12/2026: chương 1 mục 1-14, chương 2 mục 15-19, chương 3 mục 20-22, chương 4 mục 23-26. Ba dấu ấn cũ đã bỏ: tuân thủ thuế, AVA Bán hàng, Áo vàng xuống chợ. Hai mục cầm tay chỉ việc và miễn phí trọn đời gộp thành mục 20 |
| 3 | Hai lần gặp: diễn đàn 14/8/2026 (ảnh `ptt_nghe`) và Đà Nẵng 28/12/2026 (ảnh `ptt`). Tên người trong chú thích chỉ lấy theo nguồn |
| 17 | Nguồn chỉ nói "đầu tư hệ thống DGX B300", không có số lượng nên không ghi. Lợi ích trên mô hình lấy từ NVIDIA: 8 GPU, 2,1 TB, attention gấp 2 lần DGX B200 (trang DGX B300); tới 35 lần rẻ hơn mỗi token là dòng Blackwell Ultra so với Hopper (blog Inside NVIDIA Blackwell Ultra). Phải giữ chú thích phạm vi so sánh |
| 21 | 49.200 tỷ là lũy kế tới 28/12/2026; 40.090 tỷ là lũy kế tới 18/8/2026 |
| 24 | Với Hà Nội chỉ có nguồn về thư cảm ơn 30/9/2026, chưa thấy tin ký kết. Ảnh 24.1c chụp ở Bắc Ninh. Ảnh ký với VINATIPC trong thư mục mới không dùng vì không phải tỉnh, thành phố |
| 16 | Ảnh là buổi trình bày thật của Tổng Giám đốc tại DX Summit 28/5/2026 (`quang`, `dxsummit`), lấy từ bài misa.vn đang dẫn nguồn, cắt bỏ dải logo ở đáy; người trong ảnh theo chú thích của bài. Bản gốc: `quang_goc.jpg`, `dxs_goc.jpg` |
| 20 | `hkd` (nhân viên MISA hướng dẫn tại sạp) và `hkd_so` (kết quả chương trình với Hội Tư vấn Thuế Việt Nam) do chủ dự án gửi. Số 4.000 người dự, 2.500 câu hỏi lấy từ `hkd_so`; đồ họa không ghi ngày nên bài cũng không ghi. Đừng lẫn với 3 triệu+ lượt xem của buổi 11/2 |
| Ảnh cho dấu ấn | Phải khớp đúng nội dung bài. Có ảnh thật thì dùng ảnh thật, không dùng khung hình phim. Hình vẽ chỉ ở bìa, cảnh mở chương, mục 15, năm hình nhỏ mục 16 và `vp_ai`; mặt người phải sáng đều, không loang màu |
| Chú thích | Không ghi "từ phim giới thiệu MISA", chân trang không có đoạn nói về tư liệu. Dòng "Nguồn:" dưới mỗi dấu ấn vẫn giữ; ghi chú số liệu B300 nằm ngay dưới dòng nguồn của mục 17, chữ nhỏ hơn |
| Linh vật dáng người | Luôn mặc áo phông vàng MISA cùng quần hoặc váy, không để hở thân máy |
| Ảnh 8.2 | Không dùng: lộ mã số thuế và tên doanh nghiệp khác |

## Luồng: nén và nhúng ảnh
1. Khai báo ở `cong-cu/danh-sach-media.mjs`: mã, tệp, gói, bề ngang tối đa.
2. `nen-media.mjs` nén mỗi ảnh ra AVIF (q52) và WebP (q74), hai cỡ (đủ cỡ, tối đa 900px), kèm ảnh mờ 20px.
3. Ghi tệp rời `cong/anh/<mã>-<băm>.<dạng>`, danh sách tên tệp `tep.json`, và gói base64 `goi-<gói>.js` chỉ dùng cho bản một tệp. Gói: mo, c1a, c1b, c2, c3, c4, ket; ảnh gói `mo` tải ngay khi mở trang.
4. Trình duyệt (`src/tai-anh.js`) thử AVIF, tải từng ảnh khi còn cách khoảng hai màn hình, chọn bản 900px hay bản lớn theo bề ngang hiển thị thật. Máy tính mạng tốt thì lúc rảnh tải nốt phần còn lại, mỗi lần 2 tấm; điện thoại hoặc bật tiết kiệm dữ liệu thì chỉ tải khi cần. Ảnh trong khung bị cắt (mở chương, hành lang ngang) phải theo dõi cả vùng chứa, vì trình duyệt không báo ảnh sắp hiện khi nó bị khung che.

Video: chưa có tư liệu. Đường đi đã sẵn: `nen-video.sh` nén dưới 4MB, khai báo trong danh sách media, trang tự dựng thẻ `<video>` tắt tiếng và chỉ phát khi trên màn hình.
