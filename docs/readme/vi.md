# Bàn làm việc tệp của không gian làm việc · dsh-files-workbench

**Plugin không vẽ lại trang “Tệp” của DeepSeek Harness — nó chỉ thêm một biểu tượng vào chính thanh tiêu đề của trang đó. Menu của biểu tượng có năm mục: ghim, tab mới cho mỗi tệp, xem trước tại chỗ, hiển thị tệp và thư mục ẩn và giới thiệu & ủng hộ (hai hàng xem trước chỉ xuất hiện khi cây đã được ghim). Mở cây tệp sẽ tự ghim cây và chia thanh bên phải thành hai khung; nhấp vào một tệp sẽ giao tệp đó cho bản xem trước gốc của DSH — mặc định mỗi tệp mở trong một tab mới, đúng như trình soạn thảo, và một cú nhấp chuyển lại kiểu thay thế tại chỗ — nên cây không bao giờ dịch chuyển còn hiển thị Markdown, tô sáng mã, hình ảnh, PDF và Office đều giữ nguyên bản gốc.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · **Tiếng Việt**

`dsh-files-workbench` · v0.24.0 · macOS / Windows / Linux · DSH `>= 0.2.2-rc.5` · MIT

## Vấn đề được giải quyết

Trên trang “Tệp” gốc của DSH, cây nhường chỗ cho bản xem trước và lần nhấp tiếp theo thay thế bản xem trước đó. Việc giữ “cây ghim ở một bên, bản xem trước gốc bám theo ở bên kia” cần neo thủ công và bị lần nhấp kế tiếp phá vỡ.

Plugin này lấp khoảng trống đó mà không thay thế bất cứ thứ gì:

- **Xem trước JSON (gấp và JSON5, bật theo mặc định)**: `.json`/`.jsonc`/`.json5` mở trong cây JSON có thể gấp (gốc mở rộng, vùng chứa lồng nhau thu gọn, mở rộng/thu gọn tất cả); chuyển sang mã nguồn để tô sáng JSON5; JSON nghiêm ngặt có tùy chọn dự phòng JSON5; hỗ trợ tìm kiếm, chọn và tự động làm mới; có thể tắt trong menu.
- **Tô sáng tệp cấu hình (bật theo mặc định)**: các mẫu `.env.*` như `.env.example`, `.env.local`, `.env.production` cùng `.gitignore` / `.gitignore.example` mở trong chế độ xem chỉ đọc có tô sáng (chú thích, khóa, `=`, giá trị, dấu nháy, `export`; chú thích, phủ định `!`, thư mục `/`, glob và ký tự thoát); `.env` vẫn dùng bản xem trước của host còn các tên `*.example` không rõ như `config.example` vẫn là văn bản thuần; tắt bằng hàng **Tô sáng tệp cấu hình** trong menu.
- **Quản lý tệp (mặc định bật)**: menu chuột phải của tệp/thư mục trong cây không gian làm việc thêm **Tìm trong tệp…**, **Thay thế trong tệp…** (thư mục) và **Đổi tên…**, **Xóa…** (tệp và thư mục). Tìm kiếm duyệt đệ quy thư mục được chọn, mặc định bỏ qua các thư mục phụ thuộc/build phổ biến và `.gitignore` (có thể bật hiển thị mục bị bỏ qua/ẩn), hỗ trợ hoa thường, toàn từ, regex và glob include/exclude, nhóm kết quả theo tệp và nhảy đến dòng xem trước; thay thế xem trước các tệp bị ảnh hưởng trước, bảo vệ từng tệp theo phiên bản và giữ nguyên xuống dòng/BOM; xóa mặc định chuyển vào thùng rác hệ thống và chỉ yêu cầu xóa vĩnh viễn sau khi xác nhận rõ ràng nếu thùng rác không khả dụng; đổi tên/xóa đồng bộ các tab xem trước đang mở. Công tắc **Quản lý tệp** trong menu tắt toàn bộ tính năng.
- **Xem trước mã có thể gấp (bật theo mặc định)**: các tệp mã như JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, mẫu Blade (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML và Vue mở trực tiếp trong xem trước hiện có với gấp/mở rộng; chế độ xem HTML do máy chủ kết xuất vẫn có trong «Mở bằng»; Blade gấp các chỉ thị khối như `@if`, `@foreach` và `@section`. Có thể tắt bằng công tắc «Xem trước gấp mã» trong menu.
- **Trang gốc được tăng cường**: đường dẫn, làm mới, tìm kiếm và menu VS Code giữ nguyên vị trí; bổ sung duy nhất là **biểu tượng “cây không gian làm việc”** ở bên phải thanh tiêu đề đó. Biểu tượng mở một menu năm hàng — **Ghim** (kèm nhãn trạng thái “Đã ghim / Chưa ghim” ở bên phải), **Tab mới cho mỗi tệp**, **Xem trước tại chỗ** (hai hàng xem trước hiển thị dấu kiểm cho chế độ hiện tại và chỉ xuất hiện khi cây đã được ghim), **Hiển thị tệp và thư mục ẩn** (khi chọn, cây cũng liệt kê các mục ẩn), một dòng phân cách và **Giới thiệu & ủng hộ**. Chọn một hàng sẽ giữ menu mở để có thể chuyển nhiều tùy chọn liên tiếp.
- **Ghim khi mở**: ngay khi tab cây xuất hiện, ghim sáng lên và thanh bên phải chia thành hai khung — cây bên trái, bản xem trước bên phải. Trạng thái ghim được ghi nhớ theo phiên, và thao tác bỏ ghim thủ công không bị tự động bật lại.
- **Bản xem trước gốc**: nội dung tệp được hiển thị bởi chính các kiểu xem trước của DSH (Markdown, tô sáng cú pháp, hình ảnh, PDF, Office…). Plugin không đọc tệp, không chuyển đổi nội dung và không xin quyền ghi.
- **Tab mới theo mặc định, như trong trình soạn thảo**: mỗi lần nhấp tệp sẽ mở một tab mới trong khung xem trước và giữ các tab trước đó; nhấp vào tệp đã mở chỉ tập trung vào tab của nó. Trang mặc định mà host đặt khi chia chỉ được bản xem trước đầu tiên đảm nhận.
- **Thay thế tại chỗ khi cần**: chọn **Xem trước tại chỗ** trong menu của biểu tượng để trở lại hành vi cũ — một tab xem trước cho mỗi khung, và nhấp tệp khác sẽ hoán đổi nội dung. Trong chế độ này **⌘/Ctrl+nhấp** vẫn mở tab mới. Chế độ được ghi nhớ theo phiên và tồn tại sau khi khởi động lại.
- **Hiển thị tệp và thư mục ẩn**: chọn **Hiển thị tệp và thư mục ẩn** trong menu, cây sẽ liệt kê ngay cả các tệp và thư mục ẩn bắt đầu bằng dấu chấm như `.git`, `.trae` và `.DS_Store`; bỏ chọn thì chúng bị ẩn lại ngay. Đây là cùng một lựa chọn mà nút hình con mắt của host trên thanh tìm kiếm chỉnh sửa, được ghi nhớ theo không gian làm việc và giữ nguyên sau khi tải lại, nên dấu kiểm trong menu luôn khớp với công tắc đó.
- **Vẫn hoạt động sau khi tải lại**: sau khi làm mới trang hoặc khởi động lại DSH, host khôi phục bố cục hai khung trước đó trong khi bộ nhớ của plugin đang trống. Trước khi mở tệp, plugin tiếp nhận khung xem trước mà host đã vẽ sẵn (chỉ đọc cấu trúc trang, không bao giờ đọc kho bố cục của host), nên các cú nhấp vẫn rơi vào khung đó; nếu hai khung đã bị gộp, cú nhấp tiếp theo sẽ chia lại.
- **Liên kết từ cuộc trò chuyện đi thẳng vào khung xem trước**: khi đã ghim, tệp được mở từ cuộc trò chuyện với AI (bao gồm liên kết tham chiếu có số dòng) đi thẳng vào khung xem trước thay vì thoáng hiện trong khung cây trước; nếu chỉ có một khung, plugin sẽ chia khung đó và mở tệp trực tiếp trong khung mới. **Liên kết web** trong cuộc trò chuyện (HTTP/HTTPS, được host mở dưới dạng tab trình duyệt) cũng vào khung xem trước mà không che khung cây đã ghim bên trái.
- **Thao tác với phần đã chọn**: chọn văn bản trong bản xem trước rồi nhấp chuột phải — **Sao chép phần đã chọn**, **Dán vào cuộc trò chuyện mới** và **Dán vào cuộc trò chuyện gần đây**, một danh sách phẳng ba hàng (không có menu con). Khi thêm, đường dẫn tệp, khoảng đã chọn và văn bản được ghi vào ô nhập của cuộc trò chuyện đích (chỉ điền bản nháp, không bao giờ tự động gửi) và chuyển sang cuộc trò chuyện đó. Bản xem trước mã và văn bản thuần trích chính xác khoảng dòng/cột; bản xem trước Markdown, PDF và Office trích đường dẫn tệp (và khoảng trang với PDF/Office) mà không bịa số dòng, còn **bản xem trước chia đoạn** của tệp vượt hạn mức chỉ trích phần văn bản nhìn thấy (không kèm số dòng lề, không chèn ngắt dòng giả tại chỗ cắt cứng). **Excel / CSV / TSV** được vẽ trên canvas không có vùng chọn DOM: chọn ô, nhấn **⌘/Ctrl+C**, rồi dùng nhóm thao tác trên thanh tiêu đề bản xem trước để dán khoảng đã sao chép dưới dạng trích dẫn trong khung `tsv`; nếu chưa sao chép mới thì chỉ trích đường dẫn tệp. Bản xem trước hình ảnh và tệp nhị phân vẫn chỉ trích đường dẫn. Với trang web, hãy cài plugin cộng đồng **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`) để duyệt trang và trích phần đã chọn; tệp `.html` cục bộ có thể chuyển sang **Mở bằng › Mã/Văn bản thuần** để trích chính xác dòng/cột.
- **Hiển thị bằng một cú nhấp**: khi cây được ghim, thanh tiêu đề của bản xem trước có thêm nút tâm ngắm. Một cú nhấp mở rộng cây đã ghim đến tệp đó, cuộn đến vị trí nhìn thấy và tô sáng toàn bộ hàng. Các thư mục đã thu gọn mở dần từng cấp, phần tô sáng di chuyển theo khi xem trước tệp khác, và bỏ ghim sẽ ẩn nút.
- **Giới thiệu & ủng hộ**: mục cuối trong menu của biểu tượng mở hộp thoại tích hợp cho biết hộp thoại này thuộc plugin nào, kèm nhóm QQ **391528810**, mã QR quyên góp của tác giả, phiên bản plugin và kho GitHub / Gitee; **Chi tiết plugin ›** ở cuối mở trang của plugin này trong mục **Plugins** của DSH để bật, tắt hoặc cấu hình, và nhấp vào mã QR sẽ phóng to ngay trong DSH thay vì mở trình duyệt.
- **19 ngôn ngữ giao diện**: nội dung chữ bám theo ngôn ngữ của DSH theo thời gian thực. Sản phẩm phát hành là một tệp `dist/client.js` duy nhất — không có bước build, không phụ thuộc runtime thêm, JavaScript thuần.

## Ảnh chụp màn hình

![Ảnh chụp màn hình: cây thư mục được ghim bên trái, bản xem trước mã gốc của DSH bên phải, mặc định một tab cho mỗi tệp](../images/preview-pinned.en.webp)

| ② Menu cây không gian làm việc | ③ Nhấp chuột phải sau khi chọn |
| --- | --- |
| ![Ảnh chụp màn hình: menu cây không gian làm việc gồm ghim, xem trước tab mới/tại chỗ, hiển thị tệp ẩn, bảy công tắc tính năng và Giới thiệu & ủng hộ](../images/preview-menu.en.webp) | ![Ảnh chụp màn hình: sau khi chọn mã, menu chuột phải ba mục — Sao chép phần đã chọn / Dán vào cuộc trò chuyện mới / Dán vào cuộc trò chuyện gần đây](../images/preview-selection.en.webp) |

| ④ Trích dẫn đi vào ô nhập trò chuyện | ⑤ Xem trước theo phân đoạn cho tệp vượt hạn mức |
| --- | --- |
| ![Ảnh chụp màn hình: trích dẫn mã hiện dưới dạng viên nang trong ô nhập trò chuyện — chỉ là bản nháp, không bao giờ tự động gửi](../images/preview-chat.en.webp) | ![Ảnh chụp màn hình: xem trước theo phân đoạn của tệp vượt hạn mức, mỗi phân đoạn chỉ đọc 256 KiB, với phân đoạn trước / tiếp theo / chuyển đến byte / sao chép phân đoạn này](../images/preview-segmented.en.webp) |

**Cách mở**

| ① Mở thanh bên phải | ② Chọn “Tệp không gian làm việc” |
| --- | --- |
| ![Nhấp biểu tượng “Mở thanh bên phải” ở góc trên bên phải của phiên](../images/open.en.png) | ![Chọn thẻ gốc “Tệp không gian làm việc” trên trang Bắt đầu; cây tự ghim và chia thanh bên](../images/guide.en.png) |

## Cài đặt

- **Chợ plugin / npm**: tìm `dsh-files-workbench` trong chợ plugin của DSH, hoặc chạy `dsh plugin --profile <profile> add dsh-files-workbench` cho bất kỳ hồ sơ nào rồi bật nó.
- **Thư mục cục bộ**: **Plugins** của DSH → **Add plugin** → chọn thư mục kho này; hoặc để agent chạy `plugin_manager` `install_bundle` với đường dẫn tuyệt đối của thư mục này.
- **Khởi động lại DSH** (macOS `Cmd+Q` rồi mở lại) hoặc tải lại trang (`Cmd+R`) để gói client mới được nạp.

Gỡ cài đặt: xóa plugin khỏi danh sách **Plugins**, hoặc dùng `plugin_manager` `remove_bundle`.

## Cách dùng

1. Mở thanh bên phải, nhấp **+** ở trên cùng, rồi chọn thẻ gốc **Tệp không gian làm việc** ở trang hướng dẫn (plugin không thêm thẻ riêng; nó chỉ tăng cường trang gốc đó).
2. Cây mở ra, ghim tự sáng và thanh bên phải chia thành hai khung (nếu đã có hai khung hoặc không đủ chỗ, quy tắc bố trí của host được áp dụng và ghim vẫn bật).
3. Nhấp một tệp trong cây → bản xem trước gốc của DSH mở ở khung còn lại (mặc định trong một tab xem trước mới).
4. Nhấp tệp khác → một tab nữa mở ra và mọi tab trước đó vẫn còn; nhấp vào tệp đã mở chỉ tập trung vào nó. Để quay lại một tab xem trước duy nhất với thay thế tại chỗ, mở menu của **biểu tượng “cây không gian làm việc”** và chọn **Xem trước tại chỗ** (hai hàng hiển thị chế độ hiện tại bằng dấu kiểm; trong chế độ đó, ⌘/Ctrl+nhấp vẫn mở tab mới). Chọn **Tab mới cho mỗi tệp** để quay lại.
5. Khi cây được ghim, thanh tiêu đề của bản xem trước hiển thị nút tâm ngắm: nhấp vào đó để mở rộng cây đến tệp đang xem trước, cuộn đến vị trí nhìn thấy và tô sáng toàn bộ hàng (các thư mục đã thu gọn mở dần từng cấp).
6. Muốn thấy cả tệp ẩn: mở menu của **biểu tượng “cây không gian làm việc”** và chọn **Hiển thị tệp và thư mục ẩn**; cây liệt kê ngay các tệp và thư mục ẩn bắt đầu bằng dấu chấm. Bỏ chọn để khôi phục bộ lọc.
7. Muốn trả hành vi cho host? Chọn **Ghim** trong menu (bên phải hiển thị “Đã ghim”) để bỏ ghim; chọn lại để ghim lại.
8. Phản hồi, quyên góp hoặc mã QR: **Giới thiệu & ủng hộ**, mục cuối trong menu.

## Quan hệ với trang “Tệp” gốc

- **Tăng cường, không thay thế**: không có kiểu trang riêng, không có trình xem tự vẽ, không có logic đọc tệp.
- Bổ sung trực quan duy nhất là một biểu tượng và menu của nó trên thanh tiêu đề trang gốc; ghim chỉ sắp xếp bố cục và bỏ ghim là trả toàn bộ quyền điều khiển về host.
- Plugin không chiếm tab khác, không đọc DOM của plugin khác và không thay đổi quyền của host hay ranh giới không gian làm việc.

## Cách hoạt động (dành cho người đóng góp)

- Một nút lối vào được tiêm vào thanh tiêu đề tệp gốc qua `ctx.slots.inject('sidebar.right.tab.files.actions', …)` — slot này do gói files gốc khai báo bên trong `FilesBody` và mang `absolutePath` theo phiên. Nút mở menu do plugin tự vẽ (`role="menu"` + `menuitemcheckbox` / `menuitem`).
- Trạng thái ghim chỉ nằm trong `localStorage` (theo phiên); mở trang tệp sẽ tự ghim một lần, thao tác bỏ ghim thủ công không bị bật lại, và hàng **Ghim** thể hiện trạng thái qua `aria-checked` cùng nhãn “Đã ghim / Chưa ghim”.
- Khi cây được ghim, plugin chặn thao tác nhấp trên các hàng tệp ở trang “Tệp” gốc trong giai đoạn capture (hàng thư mục, trạng thái không ghim và các cú nhấp khác không bị ảnh hưởng), phân giải địa chỉ `dsh-resource://file/session/<sid>/<path>` rồi gọi trực tiếp `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` vào khung xem trước, nên khung của cây không bao giờ nhấp nháy. Khi cú nhấp không bị chặn (ví dụ khi host mở tệp bằng chương trình), plugin chuyển sang đường quan sát: tìm tab của host trong ảnh chụp `ctx.sidebarRight.openTabs`, mở lại bằng `openResource(..., { replaceTab })` trong khung đã ghim rồi đóng bản sao của host trong `setTimeout` — thay đổi bố cục ngay trong cùng thông báo sẽ khiến surface bị crash.
- Sau khi tải lại hoặc khởi động lại, hai khung là do host tự khôi phục trong khi bộ nhớ plugin trống: trước khi mở tệp, plugin tiếp nhận khung mà host đã vẽ bằng `adoptPreviewPane` (chỉ đọc cấu trúc trang, không bao giờ đọc kho `dsh.sidebar-right.v1.*`) và ghi các tab sẵn có vào `opened`; nếu hai khung đã bị gộp, nó chia lại.
- Hiển thị tệp và thư mục ẩn: cây và bộ lọc mục ẩn thuộc về host; nút hình con mắt của host nằm trên thanh tìm kiếm (`[data-files-show-hidden]`) và lựa chọn được lưu trong `dsh.sidebar-files.workspace-search.v1` của chính host (theo không gian làm việc). Plugin không giữ bản sao: hàng menu chỉ **chuyển tiếp** một cú nhấp — mở thanh tìm kiếm nếu đang đóng, nhấn nút con mắt, rồi đóng thanh đó lại trong cùng một tác vụ, nên không có trạng thái trung gian nào được vẽ ra. Dấu kiểm được đọc từ `aria-pressed` của nút con mắt, hoặc khi nút không có trong DOM thì từ tùy chọn không gian làm việc do host lưu; nếu host không có công tắc này, nhấp vào hàng không đổi trạng thái và không báo lỗi.
- Chế độ xem trước: `localStorage` lưu `modes[sessionId]` theo phiên (giá trị mặc định `tabs` không bao giờ được ghi). Ở chế độ `tabs`, plugin ghi nhớ các tab xem trước do nó mở (`opened`, tối đa 64) để chỉ tập trung vào tab của mình; ở chế độ `replace`, nó trỏ `replaceTab` tới tab xem trước hiện tại của khung đó để thay thế tại chỗ. Hai hàng chế độ chỉ xuất hiện khi cây được ghim và giữ menu mở khi được chọn.
- Việc chia dùng `ctx.sidebarRight.split()` rồi dọn tab mồi của khung mới bằng hiệu `openTabs`; host cho tối đa hai khung, nên khi không đủ chỗ plugin từ bỏ việc chia và trả về cách bố trí gốc.
- Chỉ dùng API công khai của host (tiêm `slot`, `openResource` / `split` / `close` / `openTabs` / `mounted`); không đọc nội dung tệp và không cần `remote.workspaceFiles`.

## Tài liệu

- [Mục lục tài liệu](../README.md): đầu mối cho tài liệu yêu cầu, triển khai và phát hành
- [Tài liệu yêu cầu](../需求文档.md) · [Nhật ký triển khai](../实现记录.md): cam kết hành vi, tiêu chí nghiệm thu và bằng chứng kiểm thử
- [Trang chi tiết plugin](../DETAIL.vi.md) · [Nhật ký thay đổi](../../CHANGELOG.md) · [LICENSE](../../LICENSE)

## Tham gia thảo luận

Nhóm QQ: **391528810** — quét mã để tham gia; câu hỏi, góp ý hoặc chỉ trò chuyện về plugin DSH đều được hoan nghênh.

[![Mã QR nhóm QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## Ủng hộ dự án

Nếu Bàn làm việc tệp của không gian làm việc giúp ích cho bạn, bạn có thể mời tác giả một ly cà phê. Việc quyên góp là tự nguyện và không bao giờ thay đổi giấy phép, tính năng hay bản cập nhật.

| Alipay | WeChat Pay |
| --- | --- |
| [![Mã QR Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![Mã QR WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

| Giới thiệu & ủng hộ | Mã QR phóng to trong ứng dụng |
| --- | --- |
| ![Hộp thoại Giới thiệu & ủng hộ](../images/support.en.png) | ![Mã QR đã phóng to](../images/zoom.en.png) |

Lối vào tương tự cũng có trong plugin: biểu tượng trên thanh tiêu đề trang Tệp → “Giới thiệu & ủng hộ” trong menu, nơi có phiên bản, mã QR nhóm QQ và mã quyên góp; nhấp vào mã QR sẽ phóng to ngay trong DSH thay vì mở trình duyệt.

## Giấy phép

MIT © 2026 zhangshiping
