# Bàn làm việc tệp của không gian làm việc · dsh-files-workbench

**Plugin thanh bên phải của DeepSeek Harness: ghim một tab cây "Tệp không gian làm việc" và giữ nội dung tệp trong một tab "Xem trước mã" riêng — nhấp vào tệp không bao giờ thay thế cây, và thao tác ghim sẽ chia thanh bên để cả hai nằm cạnh nhau.**

<!--LANG_SWITCH--> [简体中文](../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · **Tiếng Việt**

`dsh-files-workbench` · v0.2.0 · DSH `>= 0.2.2-rc.5` · MIT

![Cây không gian làm việc và bản xem trước mã cạnh nhau](../images/window.en.png)

## Vấn đề được giải quyết

Trang Files tích hợp của DSH đúng là có mở một tab xem trước, nhưng khi nhấp vào tệp khác trong cây bên trong bản xem trước đó thì **tab xem trước bị thay thế ngay tại chỗ**, và không có bố cục nào giữ cây được ghim với bản xem trước bên cạnh. Khi đọc qua nhiều tệp, tab cứ bị hoán đổi, hoặc các tab xem trước chồng chất lên nhau.

Plugin này làm đúng hai việc:

- **Tệp không gian làm việc**: một tab trang hiển thị cây không gian làm việc gốc (tải lười, biểu tượng và gốc theo phiên đều tái sử dụng từ máy chủ).
- **Xem trước mã**: một tab trang hiển thị văn bản ở chế độ chỉ đọc. Nhấp vào tệp trong cây chỉ cập nhật tab xem trước này; tab cây vẫn giữ nguyên vị trí.

Muốn xem cạnh nhau? Nhấp vào **ghim** ở bên trái tiêu đề tab cây: plugin chia thanh bên phải, đặt một bản xem trước trống ở phía bên kia, và mọi tệp bạn nhấp sau đó sẽ mở ở đó.

| Mục trong hướng dẫn | Bố cục chia đôi |
| --- | --- |
| ![Hai thẻ trong hướng dẫn thanh bên phải](../images/guide.en.png) | ![Cây và bản xem trước cạnh nhau](../images/split.en.png) |

## Tính năng

- **Cây tệp được ghim**: cây là một tab trang thực sự — nhấp vào tệp, bản xem trước hay tab khác không bao giờ thay thế nó.
- **Xem trước tại chỗ**: nhấp vào tệp khác sẽ hoán đổi nội dung của cùng tab xem trước thay vì xếp chồng các tab xem trước.
- **Ghim = chia đôi**: một cú nhấp chia thanh bên và mở bản xem trước trống ở khung mới; bỏ ghim vẫn giữ bản xem trước ở đó để tái sử dụng.
- **Chỉ đọc theo thiết kế**: không ghi, đổi tên hay xóa. Việc đọc đi qua khả năng `workspaceFiles` của máy chủ, chỉ đọc và giới hạn trong không gian làm việc.
- **19 ngôn ngữ giao diện**, theo cài đặt ngôn ngữ của DSH: tiếng Trung giản thể, tiếng Trung phồn thể, tiếng Anh, tiếng Nhật, tiếng Hàn, tiếng Đức, tiếng Pháp, tiếng Tây Ban Nha, tiếng Bồ Đào Nha, tiếng Nga, tiếng Ý, tiếng Hà Lan, tiếng Ba Lan, tiếng Thổ Nhĩ Kỳ, tiếng Indonesia, tiếng Việt, tiếng Thái, tiếng Hindi và tiếng Ả Rập (hướng RTL chính xác).
- **Không bước build, không phụ thuộc thêm**: JavaScript thuần; máy chủ tải trực tiếp `client.js`.

## Cài đặt

- **Chợ plugin**: tìm `dsh-files-workbench`, cài đặt và bật. Nếu chợ chưa lập chỉ mục, hãy dùng cách cài đặt cục bộ bên dưới.
- **Thư mục cục bộ**: DSH **Plugin** → **Thêm plugin** → chọn thư mục kho này; hoặc để một agent chạy `install_bundle` của `plugin_manager` với đường dẫn tuyệt đối của thư mục này.
- Sau khi cài, **khởi động lại DSH** (macOS `Cmd+Q` rồi mở lại) hoặc tải lại trang (`Cmd+R`) để nạp gói máy khách mới.

Gỡ cài đặt: xóa plugin khỏi danh sách **Plugin**, hoặc dùng `remove_bundle` của `plugin_manager`.

## Cách sử dụng

1. Mở thanh bên phải và nhấp **+** ở trên cùng (hoặc dùng trang hướng dẫn của khung trống).
2. Trang hướng dẫn hiển thị hai thẻ, **Tệp không gian làm việc** và **Xem trước mã**. Nhấp **Tệp không gian làm việc** để mở cây.
3. Nhấp vào tệp trong cây: tab **Xem trước mã** mở ra với nội dung. Nhấp tệp khác thì chính tab đó cập nhật tại chỗ; tab cây vẫn còn đó.
4. Để xem cạnh nhau, nhấp vào ghim ở bên trái tiêu đề tab cây. Thanh bên chia thành hai khung với cây và bản xem trước trống; các tệp bạn nhấp sau đó hiển thị ở khung xem trước.
5. Bỏ ghim bằng cách nhấp lại vào ghim. Bản xem trước vẫn ở khung đó và tiếp tục được tái sử dụng.

## Cách hoạt động (dành cho người đóng góp)

- Cả hai loại tab được đăng ký dưới dạng **page** thông qua API công khai `ctx.sidebarRightTabs.register()` (chúng không nhận địa chỉ tài nguyên nào); điểm vào của chúng là các thẻ hướng dẫn sau nút "+" của thanh bên.
- Cây không được viết lại: trang kết xuất `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })`, tái sử dụng factory cây gốc và chỉ đảm nhận callback "nhấp tệp".
- Bản xem trước đọc văn bản qua `ctx.remote.workspaceFiles.read(sessionId, path, {}, signal)` (khả năng của máy chủ trả về phong bì `ok/error`) và kết xuất thành văn bản thuần theo dòng; các tệp không phải UTF-8, quá lớn và nằm ngoài không gian làm việc nhận thông báo lỗi đã bản địa hóa.
- Việc chia, tab và ràng buộc phiên đều dùng API công khai của máy chủ (`openTab` / `split` / `close` / `openTabs` / `mounted`). Plugin không thay thế UI của máy chủ hay chạm vào DOM của plugin khác.
- Cờ ghim được lưu theo phiên trong `localStorage`. Máy chủ không lưu bền tham số điều hướng của tab, nên sau khi khởi động lại bản xem trước trống cho đến khi bạn nhấp lại vào một tệp.

## Khả năng tương thích

- Yêu cầu DSH `>= 0.2.2-rc.5` (mức cơ sở hiện tại).
- Hoạt động ở thanh bên phải DSH Web/desktop; không thay đổi thanh bên trái, khu vực hội thoại hay quyền ghi tệp.

## Tài liệu

- [Mục lục tài liệu](../README.md) (tiếng Trung)
- [Yêu cầu v0.5](../需求文档.md): câu chuyện người dùng, FR-01…FR-07, AC-01…AC-18, rủi ro, mã khung.
- [Bản ghi triển khai](../实现记录.md): ánh xạ yêu cầu sang triển khai và kiểm chứng tĩnh, đầu-cuối và UI thật (M1–M8).
- Trang chi tiết plugin (19 ngôn ngữ): [English](../DETAIL.en.md) · [简体中文](../DETAIL.zh.md) · các ngôn ngữ khác trong `docs/DETAIL.<locale>.md`
- Tất cả README đã dịch nằm trong thư mục này (`docs/readme/`).

## Hạn chế đã biết

- Văn bản thuần chỉ đọc: không chỉnh sửa/lưu/tạo/xóa, không tô sáng cú pháp, không xem trước hình ảnh hay nhị phân.
- Chia đôi là khả năng gốc của DSH: **tối đa hai khung mỗi phiên**; ngưỡng chia và độ rộng khung theo máy chủ, plugin không thêm thao tác kéo độ rộng riêng.
- Cờ ghim được ghi nhớ theo phiên, nhưng tệp xem trước hiện tại không được khôi phục qua các lần khởi động lại (máy chủ không lưu bền tham số điều hướng tab).
- Máy chủ không cung cấp API "đóng các tab khác trong khung này", nên ghim chỉ dọn các tab xem trước của chính plugin này và để nguyên các tab gốc.

## Tham gia thảo luận

Có câu hỏi, ý tưởng, hay chỉ muốn trò chuyện về plugin DSH? Hãy tham gia nhóm QQ LaravelAdmin: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="Mã QR nhóm QQ LaravelAdmin"></a>

## Ủng hộ dự án

Nếu Bàn làm việc tệp của không gian làm việc giúp ích cho bạn, bạn có thể mời tác giả một ly cà phê. Việc quyên góp là tự nguyện, **không bao giờ thay đổi giấy phép, tính năng hay bản cập nhật**, và không mở khóa đặc quyền nào.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Mã QR Alipay"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="Mã QR WeChat Pay"></a>
</p>

> Mục tương tự có trong plugin: nút ♥ trên thanh tiêu đề tab cây mở “Giới thiệu & ủng hộ”.

## Giấy phép

[MIT](../LICENSE) © 2026 zhangshiping
