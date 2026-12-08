# Bàn làm việc tệp của không gian làm việc · dsh-files-workbench

**Plugin không vẽ lại trang “Tệp” của DeepSeek Harness — nó chỉ thêm hai biểu tượng vào chính thanh tiêu đề của trang đó: 📌 ghim và ♥ ủng hộ. Mở cây tệp sẽ tự ghim cây và chia thanh bên phải thành hai khung; nhấp vào một tệp sẽ giao tệp đó cho bản xem trước gốc của DSH và lần nhấp tiếp theo thay nội dung ngay tại chỗ, nên cây không bao giờ dịch chuyển còn hiển thị Markdown, tô sáng mã, hình ảnh, PDF và Office đều giữ nguyên bản gốc.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · **Tiếng Việt**

`dsh-files-workbench` · v0.7.0 · DSH `>= 0.2.2-rc.5` · MIT

## Vấn đề được giải quyết

Trên trang “Tệp” gốc của DSH, cây nhường chỗ cho bản xem trước và lần nhấp tiếp theo thay thế nó. Việc giữ “cây ghim ở một bên, bản xem trước gốc bám theo ở bên kia” cần neo thủ công và bị lần nhấp kế tiếp phá vỡ.

Plugin này lấp khoảng trống đó mà không thay thế bất cứ thứ gì:

- **Trang gốc được tăng cường**: đường dẫn, làm mới, tìm kiếm và menu VS Code giữ nguyên vị trí; bổ sung duy nhất là biểu tượng **📌 ghim** (hiển thị trạng thái hiện tại) và **♥ ủng hộ** ở bên phải thanh tiêu đề đó.
- **Ghim khi mở**: ngay khi tab cây xuất hiện, ghim sáng lên và thanh bên phải chia thành hai khung — cây bên trái, bản xem trước bên phải. Trạng thái ghim được ghi nhớ theo phiên.
- **Bản xem trước gốc**: nội dung tệp được hiển thị bởi chính các kiểu xem trước của DSH (Markdown, tô sáng cú pháp, hình ảnh, PDF, Office…). Plugin không đọc tệp, không chuyển đổi nội dung và không xin quyền ghi.
- **Thay thế tại chỗ**: mỗi khung giữ đúng một tab xem trước; nhấp tệp khác sẽ hoán đổi nội dung, nên không có tab chồng chất và cây đứng yên.
- **Hiển thị bằng một cú nhấp**: khi cây được ghim, thanh tiêu đề của bản xem trước có thêm nút tâm ngắm. Một cú nhấp mở rộng cây đã ghim đến tệp đó, cuộn đến vị trí nhìn thấy và tô sáng toàn bộ hàng. Các thư mục đã thu gọn mở dần từng cấp, phần tô sáng di chuyển theo khi xem trước tệp khác, và bỏ ghim sẽ ẩn nút.
- **Giới thiệu & ủng hộ**: ♥ mở hộp thoại tích hợp cho biết hộp thoại này thuộc plugin nào, kèm nhóm QQ **391528810**, mã QR quyên góp của tác giả, phiên bản plugin và kho GitHub / Gitee; **Chi tiết plugin ›** ở cuối mở trang của plugin này trong mục **Plugins** của DSH để bật, tắt hoặc cấu hình, và nhấp vào mã QR sẽ phóng to ngay trong DSH thay vì mở trình duyệt.
- **19 ngôn ngữ giao diện**, không có bước build, không phụ thuộc thêm — JavaScript thuần.

## Ảnh chụp màn hình

![Khung đỏ: thanh tiêu đề trang Tệp gốc có thêm biểu tượng ghim và ủng hộ; khung bên phải là bản xem trước gốc của DSH](../images/window.en.png)

> Chú thích: ① hai biểu tượng được thêm vào thanh tiêu đề của trang gốc (📌 ghim / ♥ giới thiệu & ủng hộ); ② trang “Tệp” gốc — ghim khi mở; ③ bản xem trước gốc của DeepSeek Harness — nhấp tệp sẽ thay nội dung tại chỗ trong khung này.

| Giới thiệu & ủng hộ | Mã QR phóng to trong ứng dụng |
| --- | --- |
| ![Hộp thoại giới thiệu & ủng hộ](../images/support.en.png) | ![Mã QR đã phóng to](../images/zoom.en.png) |

**Cách mở**

| ① Mở thanh bên phải | ② Chọn “Tệp không gian làm việc” |
| --- | --- |
| ![Nhấp biểu tượng “Mở thanh bên phải” ở góc trên bên phải của phiên](../images/open.en.png) | ![Chọn thẻ “Tệp không gian làm việc” trên trang Bắt đầu; cây tự ghim và chia thanh bên](../images/guide.en.png) |

## Cài đặt

- **Chợ plugin**: tìm `dsh-files-workbench`, cài và bật (dùng cách cài cục bộ bên dưới nếu chợ chưa liệt kê).
- **Thư mục cục bộ**: **Plugins** của DSH → **Add plugin** → chọn thư mục kho này; hoặc để agent chạy `plugin_manager` `install_bundle` với đường dẫn tuyệt đối của thư mục này.
- **Khởi động lại DSH** (macOS `Cmd+Q` rồi mở lại) hoặc tải lại trang (`Cmd+R`) để gói client mới được nạp.

Gỡ cài đặt: xóa plugin khỏi danh sách **Plugins**, hoặc dùng `plugin_manager` `remove_bundle`.

## Cách dùng

1. Mở thanh bên phải, nhấp **+** ở trên cùng, rồi chọn thẻ **Cây tệp đã ghim** ở trang hướng dẫn.
2. Cây mở ra, ghim tự sáng và thanh bên phải chia thành hai khung (nếu đã có hai khung hoặc không đủ chỗ, quy tắc bố trí của host được áp dụng và ghim vẫn bật).
3. Nhấp một tệp trong cây → bản xem trước gốc của DSH mở ở khung còn lại.
4. Nhấp tệp khác → nội dung xem trước được thay tại chỗ; cây vẫn ghim.
5. Khi cây được ghim, thanh tiêu đề của bản xem trước hiển thị nút tâm ngắm: nhấp vào đó để mở rộng cây đến tệp đang xem trước, cuộn đến vị trí nhìn thấy và tô sáng toàn bộ hàng (các thư mục đã thu gọn mở dần từng cấp).
6. Muốn trả hành vi cho host? Nhấp ghim để bỏ ghim; nhấp lần nữa để ghim lại.
7. Phản hồi, quyên góp hoặc mã QR: nhấp ♥ trên thanh tiêu đề.

## Quan hệ với trang “Tệp” gốc

- **Tăng cường, không thay thế**: không có kiểu trang riêng, không có trình xem tự vẽ, không có logic đọc tệp.
- Bổ sung trực quan duy nhất là hai biểu tượng trên thanh tiêu đề trang gốc; ghim chỉ sắp xếp bố cục và bỏ ghim là trả toàn bộ quyền điều khiển về host.
- Plugin không chiếm tab khác, không đọc DOM của plugin khác và không thay đổi quyền của host hay ranh giới không gian làm việc.

## Cách hoạt động (dành cho người đóng góp)

- Hai nút được tiêm vào thanh tiêu đề tệp gốc qua `ctx.slots.inject('sidebar.right.tab.files.actions', …)` — slot này do gói files gốc khai báo bên trong `FilesBody` và mang `absolutePath` theo phiên.
- Trạng thái ghim chỉ nằm trong `localStorage` (theo phiên); mặc định là không ghim và biểu tượng thể hiện trạng thái qua `aria-pressed`.
- Plugin không chặn thao tác nhấp gốc: sau khi host mở tab tệp, plugin tìm tab đó qua ảnh chụp `ctx.sidebarRight.openTabs` rồi gọi `ctx.sidebarRight.openResource(address, { paneId, replaceTab, revealIfOpened: false })` để đặt nó vào khung đã ghim, sau đó đóng bản sao host vừa mở trong `setTimeout` — thay đổi bố cục ngay trong cùng thông báo sẽ khiến surface bị crash.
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

Lối vào tương tự cũng có trong plugin: ♥ trên thanh tiêu đề trang Tệp → “Giới thiệu & ủng hộ”, nơi có phiên bản, mã QR nhóm QQ và mã quyên góp; nhấp vào mã QR sẽ phóng to ngay trong DSH thay vì mở trình duyệt.

## Giấy phép

MIT © 2026 zhangshiping
