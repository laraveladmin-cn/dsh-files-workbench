<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · **Tiếng Việt**

![Ảnh chụp màn hình: cây thư mục được ghim bên trái, bản xem trước mã gốc của DSH bên phải, mặc định một tab cho mỗi tệp](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-pinned.en.webp)

| ② Menu cây không gian làm việc | ③ Nhấp chuột phải sau khi chọn |
| --- | --- |
| ![Ảnh chụp màn hình: menu cây không gian làm việc gồm ghim, xem trước tab mới/tại chỗ, hiển thị tệp ẩn, bảy công tắc tính năng và Giới thiệu & ủng hộ](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-menu.en.webp) | ![Ảnh chụp màn hình: sau khi chọn mã, menu chuột phải ba mục — Sao chép phần đã chọn / Dán vào cuộc trò chuyện mới / Dán vào cuộc trò chuyện gần đây](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-selection.en.webp) |

| ④ Trích dẫn đi vào ô nhập trò chuyện | ⑤ Xem trước theo phân đoạn cho tệp vượt hạn mức |
| --- | --- |
| ![Ảnh chụp màn hình: trích dẫn mã hiện dưới dạng viên nang trong ô nhập trò chuyện — chỉ là bản nháp, không bao giờ tự động gửi](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-chat.en.webp) | ![Ảnh chụp màn hình: xem trước theo phân đoạn của tệp vượt hạn mức, mỗi phân đoạn chỉ đọc 256 KiB, với phân đoạn trước / tiếp theo / chuyển đến byte / sao chép phân đoạn này](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-segmented.en.webp) |

**Bàn làm việc tệp của không gian làm việc** không phải một trình duyệt tệp khác: nó tăng cường chính trang “Tệp” của DeepSeek Harness. Nó chỉ thêm một **biểu tượng “cây không gian làm việc”** vào thanh tiêu đề của trang đó, với menu gồm năm mục: ghim, tab mới cho mỗi tệp, xem trước tại chỗ, hiển thị tệp và thư mục ẩn và giới thiệu & ủng hộ (hai hàng xem trước chỉ xuất hiện khi cây đã được ghim). Mở cây sẽ làm ghim sáng lên và chia thanh bên phải thành hai khung; nhấp một tệp sẽ giao nó cho bản xem trước gốc của DSH. Mặc định mỗi tệp mở trong một tab xem trước mới như trong trình soạn thảo; một cú nhấp đưa về một tab duy nhất với thay thế tại chỗ. Đường dẫn, làm mới, tìm kiếm và menu VS Code vẫn không bị đụng tới.

## Tính năng

- **Xem trước JSON (gấp và JSON5, bật theo mặc định)**: `.json`/`.jsonc`/`.json5` mở trong cây JSON có thể gấp (gốc mở rộng, vùng chứa lồng nhau thu gọn, mở rộng/thu gọn tất cả); chuyển sang mã nguồn để tô sáng JSON5; JSON nghiêm ngặt có tùy chọn dự phòng JSON5; hỗ trợ tìm kiếm, chọn và tự động làm mới; có thể tắt trong menu.
- **Tô sáng tệp cấu hình (bật theo mặc định)**: các mẫu `.env.*` như `.env.example`, `.env.local`, `.env.production` cùng `.gitignore` / `.gitignore.example` mở trong chế độ xem chỉ đọc có tô sáng (chú thích, khóa, `=`, giá trị, dấu nháy, `export`; chú thích, phủ định `!`, thư mục `/`, glob và ký tự thoát); `.env` vẫn dùng bản xem trước của host còn các tên `*.example` không rõ như `config.example` vẫn là văn bản thuần; tắt bằng hàng **Tô sáng tệp cấu hình** trong menu.
- **Quản lý tệp (mặc định bật)**: menu chuột phải của tệp/thư mục trong cây không gian làm việc thêm **Tìm trong tệp…**, **Thay thế trong tệp…** (thư mục) và **Đổi tên…**, **Xóa…** (tệp và thư mục). Tìm kiếm duyệt đệ quy thư mục được chọn, mặc định bỏ qua các thư mục phụ thuộc/build phổ biến và `.gitignore` (có thể bật hiển thị mục bị bỏ qua/ẩn), hỗ trợ hoa thường, toàn từ, regex và glob include/exclude, nhóm kết quả theo tệp và nhảy đến dòng xem trước; thay thế xem trước các tệp bị ảnh hưởng trước, bảo vệ từng tệp theo phiên bản và giữ nguyên xuống dòng/BOM; xóa mặc định chuyển vào thùng rác hệ thống và chỉ yêu cầu xóa vĩnh viễn sau khi xác nhận rõ ràng nếu thùng rác không khả dụng; đổi tên/xóa đồng bộ các tab xem trước đang mở. Công tắc **Quản lý tệp** trong menu tắt toàn bộ tính năng.
- **Xem trước mã có thể gấp (bật theo mặc định)**: các tệp mã như JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, mẫu Blade (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML và Vue mở trực tiếp trong xem trước hiện có với gấp/mở rộng; chế độ xem HTML do máy chủ kết xuất vẫn có trong «Mở bằng»; Blade gấp các chỉ thị khối như `@if`, `@foreach` và `@section`. Có thể tắt bằng công tắc «Xem trước gấp mã» trong menu.
- **Trang gốc được tăng cường**: trang Tệp không bị thay thế hay vẽ lại — chỉ có một biểu tượng lối vào và menu của nó được tiêm vào; hàng ghim hiển thị “Ghim” kèm nhãn trạng thái “Đã ghim / Chưa ghim” ở bên phải.
- **Ghim khi mở**: khi tab cây xuất hiện, ghim sáng lên và thanh bên chia đôi (cây bên trái, bản xem trước bên phải); trạng thái ghim được ghi nhớ theo phiên, và thao tác bỏ ghim thủ công không bị tự động bật lại.
- **Bản xem trước gốc**: hiển thị Markdown, tô sáng cú pháp, hình ảnh / PDF / Office đều dùng các kiểu xem trước của chính host; plugin không bao giờ đọc hay chuyển đổi nội dung tệp.
- **Mặc định mở tab mới, như trình soạn thảo**: mỗi tệp được nhấp mở một tab xem trước mới và giữ nguyên các tab đã mở; nhấp vào tệp đã mở chỉ đưa nó vào tiêu điểm. Trang do host dựng sẵn chỉ được bản xem trước đầu tiên tiếp quản.
- **Thay thế tại chỗ khi cần**: chọn **Xem trước tại chỗ** trong menu của biểu tượng để quay lại một tab xem trước duy nhất hoán đổi nội dung (hai hàng độc lập và dấu kiểm cho biết chế độ hiện tại; chúng chỉ có ý nghĩa khi cây đã được ghim); trong chế độ đó, ⌘/Ctrl-nhấp vẫn mở tab mới. Chế độ được ghi nhớ theo phiên.
- **Vẫn hoạt động sau khi tải lại**: sau khi làm mới hoặc khởi động lại, host khôi phục hai khung trong khi bộ nhớ của plugin đang trống; plugin tiếp nhận khung đã được vẽ sẵn trên trang (chỉ đọc cấu trúc trang, không bao giờ đọc kho bố cục của host), nên các cú nhấp vẫn rơi vào đó, và nếu hai khung đã bị gộp thì nó chia lại.
- **Liên kết trò chuyện vào thẳng khung xem trước**: khi đã ghim, tệp được mở từ cuộc hội thoại AI (kể cả tham chiếu số dòng) sẽ vào thẳng khung xem trước thay vì thoáng hiện trong khung cây rồi mới bị chuyển đi; nếu chỉ có một khung, plugin chia khung đó và mở tệp trực tiếp trong khung mới. Liên kết web trong cuộc trò chuyện (HTTP/HTTPS, được host mở dưới dạng tab trình duyệt) cũng vào khung xem trước mà không che khung cây đã ghim bên trái.
- **Hiển thị tệp và thư mục ẩn**: khi chọn trong menu, cây liệt kê ngay các tệp và thư mục ẩn bắt đầu bằng dấu chấm như `.git`, `.trae` và `.DS_Store`, và bỏ chọn thì ẩn chúng ngay; đây là cùng lựa chọn với nút hình con mắt của host trên thanh tìm kiếm (ghi nhớ theo không gian làm việc và giữ nguyên sau khi tải lại), nên dấu kiểm trong menu luôn khớp với công tắc của host.
- **Hiển thị bằng một cú nhấp**: khi đã ghim, thanh tiêu đề của bản xem trước có nút tâm ngắm; nhấp vào đó sẽ mở rộng cây đã ghim đến tệp đó, cuộn tới vùng nhìn thấy và làm nổi bật toàn bộ dòng. Các thư mục đang thu gọn mở dần từng cấp, và khi bỏ ghim nút sẽ biến mất.
- **Thao tác với phần đã chọn**: chọn văn bản trong bản xem trước rồi nhấp chuột phải — **Sao chép phần đã chọn**, **Dán vào cuộc trò chuyện mới** và **Dán vào cuộc trò chuyện gần đây** (chỉ điền bản nháp, không bao giờ tự động gửi); bản xem trước mã và văn bản thuần nêu chính xác dòng/cột, bản xem trước Markdown, PDF và Office nêu đường dẫn tệp (kèm khoảng trang với PDF/Office) mà không bịa số dòng, còn **bản xem trước chia đoạn** của tệp vượt hạn mức chỉ lấy văn bản nhìn thấy (không kèm số dòng lề, không chèn ngắt dòng giả tại chỗ cắt cứng). **Excel / CSV / TSV** được vẽ trên canvas không có vùng chọn DOM: chọn ô, nhấn **⌘/Ctrl+C** rồi dán khoảng đã sao chép từ nhóm thao tác trên thanh tiêu đề dưới dạng trích dẫn trong khung `tsv`; nếu chưa sao chép mới thì chỉ trích đường dẫn. HTML (iframe cách ly) và hình ảnh vẫn chỉ trích đường dẫn, và bản xem trước HTML mặc định không đưa được phần đã chọn vào cuộc trò chuyện; với trang web, nên cài plugin cộng đồng **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`).
- **Giới thiệu & ủng hộ**: mục cuối trong menu của biểu tượng mở hộp thoại cho biết hộp thoại này thuộc plugin nào, kèm nhóm QQ, mã QR quyên góp Alipay / WeChat, phiên bản plugin và kho GitHub / Gitee; **Chi tiết plugin ›** ở cuối mở trang của plugin này trong mục **Plugins** của DSH để bật, tắt hoặc cấu hình; mã QR phóng to ngay trong DSH thay vì mở trình duyệt.
- **19 ngôn ngữ giao diện**, theo ngôn ngữ của DSH, bao gồm tiếng Ả Rập từ phải sang trái; sản phẩm phát hành là một tệp `dist/client.js` duy nhất — không có bước build, không phụ thuộc thêm.

## Cài đặt

- **Chợ plugin**: tìm `dsh-files-workbench` trong chợ plugin của DSH, rồi bật nó trong danh sách **Plugins**.
- **CLI**: `dsh plugin --profile <profile> add dsh-files-workbench` (hồ sơ nào cũng được; sau đó khởi động lại DSH).
- **Thư mục cục bộ**: DSH → **Plugins** → **Thêm plugin** → chọn kho lưu trữ này; hoặc để agent chạy `plugin_manager` `install_bundle` với thư mục này.
- Sau khi cài đặt hoặc nâng cấp, hãy khởi động lại DSH (macOS `Cmd+Q`, rồi mở lại) hoặc tải lại trang (`Cmd+R`) để gói client mới được nạp.

## Cách dùng

1. Mở thanh bên phải, nhấp **+** và chọn thẻ gốc **Tệp không gian làm việc** ở trang hướng dẫn (plugin không thêm thẻ riêng).
2. Ghim tự sáng và thanh bên phải chia thành hai khung (nếu đã có hai khung hoặc không đủ chỗ, quy tắc bố trí của host được áp dụng).
3. Nhấp một tệp trong cây → tệp mở trong bản xem trước gốc của DSH (mặc định trong tab xem trước mới).
4. Nhấp tệp khác → một tab mới mở ra và các tab trước vẫn còn; nhấp vào tệp đã mở chỉ đưa nó vào tiêu điểm. Để quay lại một tab xem trước duy nhất với thay thế tại chỗ, mở menu của **biểu tượng “cây không gian làm việc”** và chọn **Xem trước tại chỗ** (hai hàng hiển thị chế độ hiện tại bằng dấu kiểm; trong chế độ đó, ⌘/Ctrl-nhấp vẫn mở tab mới). Chọn **Tab mới cho mỗi tệp** để quay lại.
5. Khi đã ghim, nhấp nút tâm ngắm ở thanh tiêu đề của bản xem trước để mở rộng cây đã ghim đến tệp đó và làm nổi bật toàn bộ dòng (các thư mục thu gọn mở dần từng cấp).
6. Muốn thấy cả tệp ẩn: mở menu của **biểu tượng “cây không gian làm việc”** và chọn **Hiển thị tệp và thư mục ẩn**; cây liệt kê ngay các tệp và thư mục ẩn bắt đầu bằng dấu chấm. Bỏ chọn để khôi phục bộ lọc.
7. Chọn **Ghim** trong menu (bên phải hiển thị “Đã ghim”) để trả quyền điều khiển cho host; chọn lại để ghim lại. Mục cuối trong menu — **Giới thiệu & ủng hộ** — mở hộp thoại phản hồi.

## Bảo mật và quyền riêng tư

- Chỉ đọc: plugin không có khả năng ghi và không bao giờ thay đổi quyền tệp của host.
- Plugin hoàn toàn không đọc nội dung tệp: nó chỉ giao địa chỉ tệp cho bản xem trước gốc, nơi vẫn giữ các kiểm tra không gian làm việc và quyền của host.
- Không thu thập hay tải lên dữ liệu nào; trạng thái ghim và bộ nhớ khung xem trước chỉ nằm trong `localStorage` cục bộ.

## Khả năng tương thích

- Yêu cầu DSH `>= 0.2.2-rc.5`.
- **Nền tảng**: hoạt động trên macOS, Windows và Linux ở bất cứ đâu DSH chạy. Plugin là JavaScript phía máy khách thuần túy: không có mô-đun native, không có mã riêng cho hệ điều hành và không có phụ thuộc runtime bổ sung (phím tắt: ⌘ trên macOS, Ctrl trên Windows và Linux).
- Chỉ dùng API thanh bên phải công khai; không thay thế giao diện host hay can thiệp vào plugin khác.

## Tham gia thảo luận

Nhóm QQ: **391528810** — quét mã để tham gia.

Phiên bản 0.15.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). Mục “Ủng hộ dự án” trong README có mã quyên góp của tác giả; **Giới thiệu & ủng hộ** trong menu của biểu tượng trên thanh tiêu đề trang Tệp mở cùng hộp thoại đó ngay trong DSH, nơi mã QR có thể được phóng to tại chỗ; **Chi tiết plugin ›** trong hộp thoại mở trang của plugin này trong mục **Plugins** của DSH, sẵn sàng để bật, tắt hoặc cấu hình.

## Hỗ trợ

| Giới thiệu & ủng hộ | Mã QR phóng to trong ứng dụng |
| --- | --- |
| ![Hộp thoại Giới thiệu & ủng hộ](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/support.en.png) | ![Mã QR đã phóng to](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/zoom.en.png) |

[![Mã QR nhóm QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

| Alipay | WeChat Pay |
| --- | --- |
| [![Mã QR Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![Mã QR WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |
