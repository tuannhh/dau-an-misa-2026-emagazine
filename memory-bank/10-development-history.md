# 10. Lịch sử phát triển

### 1. Dựng e-magazine lần đầu (23 và 24/12/2026)
**Yêu cầu:** biến bộ ảnh 26 dấu ấn thành e-magazine hoành tráng, có 3D; tự tìm thông tin viết bài; Codex và Antigravity cùng làm; chạy Docker trước.
**Đã làm:** tra cứu và đối chiếu nguồn cho 25/26 mục; nền WebGL một canvas biến hình theo chặng; mô hình GPU bung lớp; hành lang ngang; bản đọc offline một tệp.
**Why:** một đám hạt đi xuyên suốt số báo giữ đồng nhất concept và nhẹ hơn nhiều cảnh 3D rời.

### 2. Nhúng base64 và nén ảnh (24/12/2026)
**Yêu cầu:** chủ dự án muốn ảnh, video nhúng base64, có cơ chế nén để tải nhanh.
**Đã làm:** nén AVIF/WebP hai cỡ, chia gói theo chương, giải mã ngoài luồng chính.
**Why:** base64 nặng hơn tệp gốc khoảng một phần ba, nên phải nén mạnh, chia gói và gzip để bù.

### 3. Bỏ trống đồng, dùng vi mạch AI (24/12/2026)
**Yêu cầu:** chủ dự án thấy nền lộn xộn, muốn bớt trống đồng, thay bằng vi mạch, AI.
**Đã làm:** `hinh-vi-mach.js` thay hình trống đồng (đã xóa khỏi `hinh-diem.js`); Codex vẽ lại cảnh mở chương 1; hạt sau phần chữ ở mọi chương giảm mạnh, điện thoại tắt hẳn.
**Why:** hình nhiều chi tiết nằm sau chữ làm khó đọc; vi mạch đúng chủ đề Agentic AI hơn.
**Tài liệu kèm theo:** 06.

### 4. Soát chéo trước bàn giao (24/12/2026)
**Yêu cầu:** Codex và Antigravity soát độc lập, Claude kiểm chứng rồi sửa.
**Đã làm:** sửa 19/20 điểm Codex nêu (giữ "lần thứ 10" ở mục 6 vì phông nền trong ảnh ghi rõ), gồm mốc nhận nhiệm vụ quốc gia (cuối 2025, không phải đầu 2026), ngày công bố B300 và AVA, số liệu xấp xỉ, tải lại gói ảnh khi mạng lỗi, mục lục cuộn được bằng chuột, bố cục màn thấp, khôi phục WebGL. Theo Antigravity: tách rõ các mục ở hành lang, đẩy hình khỏi tên chương, bỏ vạch góc khi ảnh tràn màn.
**Why:** hai bên soát hai mặt khác nhau; số liệu sai mốc là rủi ro lớn nhất của một ấn phẩm công bố.
**Tài liệu kèm theo:** 06, 09.

### 5. Tạo kho git (24/12/2026)
**Yêu cầu:** chủ dự án muốn lưu bản hiện tại bằng git trên máy, chưa đẩy lên GitHub.
**Đã làm:** dữ liệu git đặt ở `D:\_git`; không đưa vào kho: `node_modules`, `src/media`, nhật ký, ảnh chụp thử và ảnh 8.2.
**Why:** Google Drive chèn `desktop.ini` làm hỏng `.git` trong vùng đồng bộ; ảnh 8.2 có thông tin của doanh nghiệp khác.
**Tài liệu kèm theo:** 02, 07.

### 6. Làm lại chữ, bố cục và bìa (24/12/2026)
**Yêu cầu:** chủ dự án thấy ngắt chữ, bố cục còn lộn xộn; cần phân cấp chính phụ, khoảng trống cân đối; thêm logo NVIDIA lên hình GPU B300; bìa và cụm "Dấu ấn MISA 26 (MISA trong năm 2026)" phải ấn tượng và nhiều tương tác hơn.
**Đã làm:** lưới 12 cột, sáu nấc khoảng cách, tiêu đề chỉ xuống dòng giữa cụm, thêm câu dẫn cho 26 mục (chia lại chữ cũ, không thêm dữ kiện); số 26 ghép từ 26 mảnh chứa ảnh thật; logo NVIDIA trên nắp tản nhiệt kèm ghi chú nhãn hiệu; tắt hạt sau phần chữ. Codex soát mã, Antigravity soát hình.
**Why:** 26 mảnh ứng với 26 dấu ấn nên bìa vừa là hình chính vừa là mục lục, tương tác có nghĩa chứ không chỉ trang trí.
**Tài liệu kèm theo:** 05, 06, 07, 09.

### 7. Đưa lên Vercel (24/12/2026)
**Yêu cầu:** chủ dự án muốn deploy bản làm lại lên Vercel.
**Đã làm:** tạo dự án `dau-an-misa-2026`, đưa bản đóng gói giống hệt cổng 8150, thêm `vercel.json`.
**Why:** lấy từ container để bản công khai đúng bản đã kiểm, không lộ mã nguồn và memory bank.
**Tài liệu kèm theo:** 07.

### 8. Linh vật chạm vào chữ, bản đồ Việt Nam, câu mở 2027 (24/12/2026)
**Yêu cầu:** câu mở năm 2027 gọn một đến hai dòng và bùng nổ hơn; linh vật ở bìa gần và tương tác với chữ; thay hình con chip ở mở chương 1 bằng hình thể hiện tầm vóc nhiệm vụ quốc gia.
**Đã làm:** ba tư thế linh vật mới (Codex vẽ); bản đồ Việt Nam có Hoàng Sa, Trường Sa với đường truyền từ Hà Nội tới 34 tỉnh, thành phố; vụ nổ sáng ném chữ lên thành hai dòng; sửa lỗi chữ xếp dọc trên màn rất rộng.
**Why:** nhiệm vụ được giao ở cấp quốc gia, hỗ trợ doanh nghiệp cả nước, nên bản đồ nói đúng ý hơn hình con chip.
**Tài liệu kèm theo:** 06, 09.

### 9. Nền mạch sống (24/12/2026)
**Yêu cầu:** nền có hiệu ứng công nghệ, nhìn ấn tượng hơn.
**Đã làm:** bản mạch sống chạy tín hiệu trên toàn trang, phản ứng theo chuột, cú bấm và tốc độ cuộn; mặt sàn mạch theo phối cảnh ở bìa; dải sáng xanh trôi chậm.
**Why:** bản thử đầu cho mọi đường mạch cùng hiện, chữ bị rối, nên chỉ giữ một phần đường luôn hiện.
**Tài liệu kèm theo:** 06.

### 10. Bìa và kiểu chữ theo mẫu, điện thoại, kết một màn hình (25/12/2026)
**Yêu cầu:** bìa và phông chữ theo mẫu thiết kế; Trường Sa gần hơn; con số có hiệu ứng chạy; nền dịu, bớt đường mạch; các mục gần nhau hơn; hình mở chương 2, AIaaS, AaaS rõ chất AI; GPU đúng hình B300 và nói lợi ích; phần kết 2027 gọn một màn hình; sửa lỗi điện thoại, nhất là khi xoay ngang.
**Đã làm:** dựng lại bìa (sân khấu, số 26 kính, 8 nhân vật mới), ba phông mới, ba hình SaaS, AIaaS, AaaS, nắp B300 theo ảnh thật, bố cục hai cột riêng cho điện thoại xoay ngang, nhãn GPU tự xếp.
**Why:** mẫu của chủ dự án là chuẩn hình ảnh từ nay; máy xoay ngang trước đó dùng chung luật một cột nên ảnh cao hơn màn hình.
**Tài liệu kèm theo:** 05, 06, 07, 09.

### 11. Đẩy lên GitHub, tách ảnh khỏi mã (26/12/2026)
**Yêu cầu:** đẩy mã kèm ảnh bài viết lên GitHub; nếu trang tải nặng thì tách ảnh, không nhất thiết base64.
**Đã làm:** tạo kho riêng tư, thêm 12 ảnh Facebook. Ảnh và phông thành tệp riêng, tải từng tấm, chọn cỡ theo màn hình, thêm `thu/tai.mjs` để đo. Mục 2 ở trên không còn đúng cho trang web, chỉ đúng cho bản một tệp.
**Kết quả đo trên cùng một máy, bản cũ so với bản mới:** bìa đủ ảnh ở máy tính 10 Mbps 2,2 giây còn 1,3; điện thoại 10 Mbps 4,1 còn 1,6; máy tính 3 Mbps 5,8 còn 2,1. Nhảy tới mục 23 ở 3 Mbps: 5,6 giây còn 0,5.
**Why:** gói base64 phải tải và giải mã xong cả chương thì tấm đầu tiên mới hiện; phông nhúng trong CSS chặn lần vẽ đầu.
**Tài liệu kèm theo:** 02, 04, 05, 06, 07, 08.

### 12. Theo tài liệu cập nhật, ảnh mới, icon MISA (31/12/2026)
**Yêu cầu:** khớp 26 dấu ấn với tài liệu mới; dùng ảnh mới; lời dẫn mở dưới 300 từ; icon trình duyệt là logo MISA; mascot mặc áo phông, quần hoặc váy, tương tác với người thật; hiển thị tốt và tải nhanh trên cả máy tính lẫn điện thoại; sửa câu 2027 bị cắt chữ.
**Đã làm:** viết lại 26 mục, bố cục và ảnh theo số mới; cảnh mở chương 3, 4, phần kết và ảnh minh họa mục 16, 20, 21 lấy từ phim giới thiệu MISA; năm hình AI Agent theo nghiệp vụ ở mục 16; icon; báo trước ảnh bìa trong HTML; đo lại mốc khi trang đổi chiều cao; thêm `thu/on-dinh.mjs`.
**Kết quả đo:** điện thoại giả lập 6 Mbps, CPU chậm 4 lần: bìa đủ ảnh 2,1 giây, không báo trước là 2,7.
**Linh vật mặc đồng phục (31/12/2026):** vẽ lại bằng AMIS OneAI (mô hình GPT Image 2.5 Sunburst, 2K, 12 credit mỗi ảnh, 12 ảnh). Áo phông vàng MISA với quần hoặc váy xanh đậm.
- Bìa: `kv-nhansu`, `kv-docsach`, `kv-cskh` mặc váy; `kv-bacsi` mặc quần, blouse mở; `kv-ba` chỉ đổi áo linh vật ở giữa. Dáng và tỉ lệ giữ như cũ nên không phải chỉnh `LINH_VAT`.
- Trong bài: `canh2` thêm hai kỹ sư người thật; `mo-aaas` (vòng sáu AI Agent); `dong-phuc-{buoc,tay,hop,tiem,cafe}` là khung hình phim, chỉ đổi quần áo linh vật.
- Giữ nguyên: `kv-bay`, `kv-totnghiep` (robot tròn, không có dáng người), `vp_ai` và năm hình `iso-*` (ảnh chủ dự án gửi, linh vật chưa mặc đồng phục), `canh3` (linh vật đã mặc áo sẵn).
- Hình cũ ở `media-goc/ve/tho/cu/`.
**Why:** lấy cảnh phim có sẵn vì đúng yêu cầu "đỡ phải gen lại" và giữ đồng nhất hình ảnh với phim.
**Tài liệu kèm theo:** 01, 05, 06, 09.

### 13. Góp ý vòng hai: ảnh khớp nội dung, bỏ ghi nguồn phim (31/12/2026)
**Yêu cầu:** mười góp ý trên ảnh chụp trang; làm ấn tượng, chỉn chu hơn.
**Đã làm:**
- Mục 16: ảnh Tổng Giám đốc trình bày ở DX Summit thay khung hình phim, viết lại đoạn chữ. Năm hình `iso-*` cho linh vật mặc đồng phục.
- Mục 15: `mo-aaas` là AVA cùng hai nhân viên MISA giữa bảy bảng số liệu ảo.
- Mở chương 2 là cảnh AI Agent họp với khách (`canh2-hop`, bản làm sáng của `dong-phuc-hop`); chương 3 là AVA giúp chủ sạp vải (`ava-ho-kd`); chương 4 là cảnh bắt tay vẽ mới, mặt sáng đều (`bat-tay-moi`).
- Mục 17: ghi chú số liệu lên sát dòng nguồn, chữ nhỏ. Mục 20: hai ảnh hướng dẫn hộ kinh doanh. Mục 21: bỏ ảnh quán cà phê.
- Viết lại lời dẫn bốn chương; bỏ chú thích "từ phim" và đoạn chữ ở chân trang.
**Chọn hình:** mỗi cảnh cho cả AMIS OneAI và Codex vẽ rồi so. Codex được dùng ở `canh3`, `canh4` và `iso-*`; OneAI ở `mo-aaas`. Đề bài để ở `cong-cu/ve-codex.py`.
**Không còn dùng trên trang:** `dong-phuc-{tay,tiem,cafe}`, `canh2` cũ, `phim_*`; tệp gốc vẫn giữ.
**Why:** ảnh phim đẹp nhưng không đúng việc bài đang kể, người đọc thấy lệch ngay.
**Tài liệu kèm theo:** 05, 06.

### 14. Ảnh thumbnail và nút chia sẻ Facebook (31/12/2026)
**Yêu cầu:** ảnh thumbnail khi chia sẻ link lên Facebook, lấy từ banner chính cũng được; có nút chia sẻ Facebook trên trang.
**Đã làm:**
- `src/chia-se/chia-se.jpg` (1200x630) chụp từ chính bìa trang bằng `cong-cu/anh-chia-se.mjs`: bỏ nút và thước, phóng to tên bốn chương. Bìa đổi thì chạy lại lệnh này rồi đóng gói lại.
- `vite.config.js` (`theChiaSe`) thêm thẻ og và chép ảnh ra `anh/chia-se-<mã băm>.jpg`. Ảnh đổi thì tên đổi, Facebook không dùng lại ảnh cũ đã lưu.
- Nút chia sẻ ở đầu trang và cuối trang là liên kết thường tới `sharer.php`; máy tính mở cửa sổ nhỏ, điện thoại mở thẳng. Không nhúng mã của Facebook nên không phải nới CSP và không theo dõi người đọc.
**Lưu ý:** Facebook lưu lại thông tin link. Link đã từng chia sẻ thì vào https://developers.facebook.com/tools/debug/ bấm "Scrape Again" để cập nhật ảnh.
**Tài liệu kèm theo:** 07.

### 15. Đổi chỗ mục 13 và 14, số liệu mới, căn đều hai bên (31/12/2026)
**Yêu cầu:** năm góp ý của chủ dự án sau khi xem trên điện thoại.
**Đã làm:**
- Mục 13 là sản phẩm công nghiệp chủ lực Hà Nội, mục 14 là Sao Khuê; ô ảnh ở bìa (`ghep-tam-bia.mjs`) đổi theo.
- Mục 3: 60.000+ đơn vị hành chính sự nghiệp, 500.000+ doanh nghiệp, hộ kinh doanh. **Số do chủ dự án cung cấp ngày 31/12/2026**, bài nguồn trên misa.vn vẫn ghi 44.500 và 400.000 tại thời điểm tháng 8.
- Mục 24 đổi tiêu đề. Mục 20 thêm ảnh `quy_mo` (hiện trọn, không cắt vì số nằm sát mép dưới), ảnh `20` xuống hàng ảnh nhỏ.
- Chữ nội dung căn đều hai bên. Dùng hàm `cd` thay cho `c`: ít khoảng trắng không ngắt hơn và `text-wrap: wrap`, vì `pretty` và việc nối cụm từ làm dòng hụt chữ, khoảng trắng giãn rộng. Tiêu đề, chú thích, nhãn số vẫn căn trái và dùng `c`.
**Tài liệu kèm theo:** 05, 06.

### 16. Lời dẫn mở mới, số khách hàng mục 10 (31/12/2026)
- Lời dẫn mở đầu dùng nguyên văn chủ dự án gửi, chỉ thêm dấu chấm cuối bài và dùng dấu × thay chữ x ở tiêu đề. Hai biểu tượng ✨🎊 trong bản gửi đã bỏ theo góp ý sau đó; ba dòng tiêu đề giãn rộng để nét chữ viết tay không đè dòng dưới.
- Mục 10: hơn 500.000 khách hàng sử dụng MISA AMIS, **số do chủ dự án cung cấp ngày 31/12/2026**; bài nguồn ghi hơn 400.000 tại thời điểm nhận giải.

### 17. Thumbnail chữ to, mục 12, 15, 20 (31/12/2026)
**Yêu cầu:** bốn mục trên thumbnail tỏa ra, chữ to dễ đọc; bỏ đoạn Chủ tịch chia sẻ và chỉnh khoảng trống; sửa chữ trắng ở mục 12; đổi chỗ hai ảnh số liệu ở mục 20.
**Đã làm:**
- Codex vẽ lại nền sân khấu có bốn bảng lớn (`media-goc/ve/tho/san-khau-cs2.png`, mã `san-khau-cs2` trong `ve-codex.py`; `san-khau-cs` là phương án không dùng). `anh-chia-se.mjs` thay nền này vào lúc chụp rồi đặt chữ lên mặt bảng theo phối cảnh. Nền chỉ dùng cho thumbnail, bìa trên trang giữ nguyên.
- Mục 12: dòng trắng dùng nguyên văn chủ dự án gửi; tiêu đề theo ảnh chủ dự án gửi (Bộ Khoa học và Công nghệ, Cục Thuế); thêm ảnh lễ trao bằng khen `bk_khcn`. Ngày 28/12 và Đà Nẵng đọc từ phông sân khấu trong ảnh, chưa có bài báo làm nguồn.
- Mục 15: bỏ đoạn `sau`, dòng Nguồn chuyển lên dưới ba bước, mục 16 nối ngay vào.
- Mục 20: `quy_mo` lên hàng ảnh đầu, `hkd_so` xuống cạnh chữ. Cả hai là ảnh vuông, phải hiện trọn vì có số ở sát mép.
- `bo-anh-facebook/muc-12-da-sua-chu.png` sửa từ ảnh chụp màn hình nên chỉ nét ở mức ảnh gốc 923px.

### 18. Nhánh `cloudflare`: chạy trên Cloudflare Workers (31/12/2026)
**Yêu cầu:** nhánh mới tên `cloudflare`, chuyển sang chạy serverless trên Cloudflare bằng wrangler.
**Đã làm:** cấu hình wrangler, `_headers`, lệnh đóng gói không cần Docker, `DIA_CHI` nhận từ biến môi trường. Đã dựng từ đầu trong máy Linux sạch và chạy thử bằng `wrangler dev`; chưa đưa lên tài khoản Cloudflare nào.
**Tài liệu kèm theo:** 07.
