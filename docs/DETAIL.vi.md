<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · **Tiếng Việt**

![Thanh tiêu đề trang Tệp gốc có thêm một biểu tượng “cây không gian làm việc” với menu gồm ghim, quyên góp & ủng hộ và chế độ xem trước; khung bên phải hiển thị hai tab xem trước gốc của DSH](images/window.en.png)

**Bàn làm việc tệp của không gian làm việc** không phải một trình duyệt tệp khác: nó tăng cường chính trang “Tệp” của DeepSeek Harness. Nó chỉ thêm một **biểu tượng “cây không gian làm việc”** vào thanh tiêu đề của trang đó, với menu gồm ghim/bỏ ghim, quyên góp & ủng hộ và chế độ xem trước. Mở cây sẽ làm ghim sáng lên và chia thanh bên phải thành hai khung; nhấp một tệp sẽ giao nó cho bản xem trước gốc của DSH. Mặc định mỗi tệp mở trong một tab xem trước mới như trong trình soạn thảo, và một cú nhấp đưa về một tab duy nhất với thay thế tại chỗ. Đường dẫn, làm mới, tìm kiếm và menu VS Code vẫn không bị đụng tới.

## Tính năng

- **Trang gốc được tăng cường**: trang Tệp không bị thay thế hay vẽ lại — chỉ có một biểu tượng lối vào và menu của nó được tiêm vào.
- **Ghim khi mở**: khi tab cây xuất hiện, ghim sáng lên và thanh bên chia đôi (cây bên trái, bản xem trước bên phải); trạng thái ghim được ghi nhớ theo phiên.
- **Bản xem trước gốc**: hiển thị Markdown, tô sáng cú pháp, hình ảnh / PDF / Office đều dùng các kiểu xem trước của chính host; plugin không bao giờ đọc hay chuyển đổi nội dung tệp.
- **Mặc định mở tab mới, như trình soạn thảo**: mỗi tệp được nhấp mở một tab xem trước mới và giữ nguyên các tab đã mở; nhấp vào tệp đã mở chỉ đưa nó vào tiêu điểm. Trang do host dựng sẵn chỉ được bản xem trước đầu tiên tiếp quản.
- **Thay thế tại chỗ khi cần**: nhấp vào dòng chế độ xem trước trong menu của biểu tượng và chuyển sang **Xem trước tại chỗ** để quay lại một tab xem trước duy nhất hoán đổi nội dung; trong chế độ đó, ⌘/Ctrl-nhấp vẫn mở tab mới. Chế độ được ghi nhớ theo phiên.
- **Hiển thị bằng một cú nhấp**: khi đã ghim, thanh tiêu đề của bản xem trước có nút tâm ngắm; nhấp vào đó sẽ mở rộng cây đã ghim đến tệp đó, cuộn tới vùng nhìn thấy và làm nổi bật toàn bộ dòng. Các thư mục đang thu gọn mở dần từng cấp, và khi bỏ ghim nút sẽ biến mất.
- **Quyên góp & ủng hộ**: mục thứ hai trong menu của biểu tượng mở hộp thoại cho biết hộp thoại này thuộc plugin nào, kèm nhóm QQ, mã QR quyên góp Alipay / WeChat, phiên bản plugin và kho GitHub / Gitee; **Chi tiết plugin ›** ở cuối mở trang của plugin này trong mục **Plugins** của DSH để bật, tắt hoặc cấu hình; mã QR phóng to ngay trong DSH thay vì mở trình duyệt.
- **19 ngôn ngữ giao diện**, theo ngôn ngữ của DSH, bao gồm tiếng Ả Rập từ phải sang trái; không có bước build, không phụ thuộc thêm.

## Cách dùng

1. Mở thanh bên phải, nhấp **+** và chọn thẻ **Cây tệp đã ghim** ở trang hướng dẫn.
2. Ghim tự sáng và thanh bên phải chia thành hai khung (nếu đã có hai khung hoặc không đủ chỗ, quy tắc bố trí của host được áp dụng).
3. Nhấp một tệp trong cây → tệp mở trong bản xem trước gốc của DSH (mặc định trong tab xem trước mới).
4. Nhấp tệp khác → một tab mới mở ra và các tab trước vẫn còn; nhấp vào tệp đã mở chỉ đưa nó vào tiêu điểm. Để quay lại một tab xem trước duy nhất với thay thế tại chỗ, mở menu của **biểu tượng “cây không gian làm việc”** và nhấp vào dòng chế độ xem trước để chuyển sang **Xem trước tại chỗ** (trong chế độ đó, ⌘/Ctrl-nhấp vẫn mở tab mới).
5. Khi đã ghim, nhấp nút tâm ngắm ở thanh tiêu đề của bản xem trước để mở rộng cây đã ghim đến tệp đó và làm nổi bật toàn bộ dòng (các thư mục thu gọn mở dần từng cấp).
6. Bỏ dấu kiểm **Ghim cây** trong menu để nhận lại hành vi của host; đánh dấu lại để ghim lại. Mục thứ hai trong menu — **Quyên góp & ủng hộ** — mở hộp thoại phản hồi.

## Bảo mật và quyền riêng tư

- Chỉ đọc: plugin không có khả năng ghi và không bao giờ thay đổi quyền tệp của host.
- Plugin hoàn toàn không đọc nội dung tệp: nó chỉ giao địa chỉ tệp cho bản xem trước gốc, nơi vẫn giữ các kiểm tra không gian làm việc và quyền của host.
- Không thu thập hay tải lên dữ liệu nào; trạng thái ghim và bộ nhớ khung xem trước chỉ nằm trong `localStorage` cục bộ.

## Khả năng tương thích

- Yêu cầu DSH `>= 0.2.2-rc.5`.
- Chỉ dùng API thanh bên phải công khai; không thay thế giao diện host hay can thiệp vào plugin khác.

## Tham gia thảo luận

Nhóm QQ: **391528810** — quét mã để tham gia.

[![Mã QR nhóm QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Phiên bản 0.8.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). Mục “Ủng hộ dự án” trong README có mã quyên góp của tác giả; **Quyên góp & ủng hộ** trong menu của biểu tượng trên thanh tiêu đề trang Tệp mở cùng hộp thoại đó ngay trong DSH, nơi mã QR có thể được phóng to tại chỗ. **Chi tiết plugin ›** trong hộp thoại mở trang của plugin này trong mục **Plugins** của DSH để bật, tắt hoặc cấu hình.
