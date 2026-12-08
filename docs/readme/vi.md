# Bàn làm việc tệp của không gian làm việc · dsh-files-workbench

**Plugin thanh bên phải của DeepSeek Harness: một tab cây "Tệp không gian làm việc" được ghim vĩnh viễn. Mở tab sẽ tự bật ghim và tự chia thanh bên thành hai khung; nhấp vào một tệp sẽ mở tệp đó trong bản xem trước tệp gốc của DeepSeek Harness — hiển thị Markdown, tô sáng mã, hình ảnh / PDF / Office — và nhấp vào tệp khác sẽ thay thế bản xem trước ngay tại chỗ trong khi cây vẫn đứng yên.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · **Tiếng Việt**

`dsh-files-workbench` · v0.4.0 · DSH `>= 0.2.2-rc.5` · MIT

![Cây tệp đã ghim bên trái, bản xem trước gốc của DSH mở tệp mã bên phải](../images/window.en.png)

## Vấn đề được giải quyết

Trang Files tích hợp của DSH có mở bản xem trước, nhưng khi bạn chọn tệp khác, cây nhường chỗ của nó và tab xem trước bị thay thế; một bố cục trong đó cây vẫn được ghim và có bản xem trước bên cạnh không phải là thứ máy chủ cung cấp sẵn.

Plugin này làm một việc, nhưng trọn vẹn:

- **Tab trang "Tệp không gian làm việc"** hiển thị cây không gian làm việc gốc (tải lười, biểu tượng và gốc theo từng phiên đều tái sử dụng từ máy chủ).
- **Ghim khi mở**: tab tự bật ghim của nó và chia thanh bên phải thành hai khung ngay khi xuất hiện — cây bên trái, chỗ cho bản xem trước bên phải.
- **Xem trước gốc**: nhấp vào tệp sẽ giao tệp cho bản xem trước tệp tích hợp của DSH (Markdown, tô sáng mã, hình ảnh, PDF, Office …). Plugin không bao giờ tự vẽ trình xem.
- **Thay thế tại chỗ**: nhấp vào tệp khác sẽ hoán đổi nội dung của tab xem trước gốc, nên các tab xem trước không bao giờ chồng lên nhau và cây không bao giờ dịch chuyển.

| Mục trong hướng dẫn | Giới thiệu & ủng hộ |
| --- | --- |
| ![Thẻ "Cây tệp đã ghim" trong hướng dẫn thanh bên phải](../images/guide.en.png) | ![Hộp thoại Giới thiệu & ủng hộ: nhóm QQ, mã QR quyên góp, phiên bản và kho mã](../images/support.en.png) |

## Tính năng

- **Cây tệp được ghim**: cây là một tab trang thực sự — nhấp vào tệp, bản xem trước hay tab khác không bao giờ thay thế nó.
- **Tự ghim + tự chia**: mở tab sẽ bật ghim và chia thanh bên; trạng thái ghim được ghi nhớ theo phiên và việc chia được khôi phục khi bạn quay lại.
- **Xem trước gốc**: việc hiển thị tệp được giao cho các loại xem trước của chính DeepSeek Harness, nên Markdown, mã tô sáng cú pháp, hình ảnh, PDF và tệp Office đều hoạt động; plugin không bao giờ tự đọc tệp không gian làm việc và không có quyền ghi.
- **Cập nhật tại chỗ**: một tab xem trước cho mỗi khung — chuyển tệp sẽ thay thế nội dung của nó.
- **Giới thiệu & ủng hộ**: ♥ trên dải tab cây mở hộp thoại với nhóm QQ, mã QR quyên góp, phiên bản plugin và các kho GitHub / Gitee. Mã QR phóng to ngay trong DSH thay vì mở tab trình duyệt.
- **19 ngôn ngữ giao diện**, theo cài đặt ngôn ngữ của DSH: Trung giản thể, Trung phồn thể, Anh, Nhật, Hàn, Đức, Pháp, Tây Ban Nha, Bồ Đào Nha, Nga, Ý, Hà Lan, Ba Lan, Thổ Nhĩ Kỳ, Indonesia, Việt, Thái, Hindi và Ả Rập (hướng RTL chính xác).
- **Không có bước build, không phụ thuộc thêm**: JavaScript thuần; máy chủ tải trực tiếp `client.js`.

## Cài đặt

- **Chợ plugin**: tìm `dsh-files-workbench`, cài đặt và bật. Nếu chợ chưa lập chỉ mục, hãy dùng cách cài đặt cục bộ bên dưới.
- **Thư mục cục bộ**: DSH **Plugin** → **Thêm plugin** → chọn thư mục kho này; hoặc để một agent chạy `install_bundle` của `plugin_manager` với đường dẫn tuyệt đối của thư mục này.
- Sau khi cài, **khởi động lại DSH** (macOS `Cmd+Q` rồi mở lại) hoặc tải lại trang (`Cmd+R`) để nạp gói máy khách mới.

Gỡ cài đặt: xóa plugin khỏi danh sách **Plugin**, hoặc dùng `remove_bundle` của `plugin_manager`.

## Cách sử dụng

1. Mở thanh bên phải và nhấp **+** ở đầu dải tab.
2. Nhấp **Cây tệp đã ghim** trên trang hướng dẫn: tab mở ra, ghim bật sáng và thanh bên chia thành hai khung.
3. Nhấp một tệp trong cây → bản xem trước gốc của DeepSeek Harness mở tệp ở bên phải (hiển thị Markdown, tô sáng mã, …).
4. Nhấp tệp khác → bản xem trước được thay thế tại chỗ; cây vẫn được ghim.
5. Bỏ ghim: nhấp vào ghim trên tiêu đề tab; nhấp lại (hoặc mở lại tab plugin) để khôi phục.
6. Phản hồi hoặc tài trợ: nhấp ♥ trên dải tab cây.

## Cách hoạt động (dành cho người đóng góp)

- Loại tab là **loại trang** được đăng ký qua API công khai `ctx.sidebarRightTabs.register()` (nó không nhận địa chỉ tài nguyên nào); mục vào của nó là thẻ hướng dẫn nằm sau **+** của thanh bên phải.
- Cây không được vẽ lại: trang gọi `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })` và chỉ đảm nhận callback "nhấp tệp".
- Bản xem trước cũng không được vẽ lại: callback giao địa chỉ `dsh-resource://file/...` cho `ctx.sidebarRight.openResource()`, để loại xem trước của chính máy chủ hiển thị nó; tab xem trước được thay thế qua `replaceTab`.
- Tự ghim: khi tab được gắn kết, nó gọi `ctx.sidebarRight.split()` và ghi lại tab hạt giống của khung mới từ ảnh chụp `openTabs`, nhờ đó lần nhấp tệp tiếp theo sẽ tự nhiên rơi vào khung đó.
- Việc chia, tab và ràng buộc phiên đều đi qua API công khai của máy chủ (`openResource` / `split` / `close` / `openTabs` / `mounted`); plugin không bao giờ thay thế UI của máy chủ, đọc DOM của plugin khác hay tự đọc nội dung tệp.
- Trạng thái ghim và bộ nhớ khung xem trước được lưu theo phiên trong `localStorage`; máy chủ không lưu bền tham số điều hướng tab, nên sau khi khởi động lại bản xem trước trống cho đến khi bạn nhấp lại vào một tệp.

## Khả năng tương thích

- Yêu cầu DSH `>= 0.2.2-rc.5` (mức cơ sở hiện tại).
- Hoạt động ở thanh bên phải DSH Web/desktop; không đụng đến thanh bên trái, khu vực hội thoại hay quyền của tệp.

## Tài liệu

- [Mục lục tài liệu](../README.md)
- [Tài liệu yêu cầu](../需求文档.md) (tiếng Trung): câu chuyện người dùng, FR-01…FR-09, AC-01…AC-22
- [Ghi chú triển khai](../实现记录.md) (tiếng Trung): ánh xạ yêu cầu và hồ sơ kiểm chứng (M1–M9)
- Trang chi tiết plugin (19 ngôn ngữ): [简体中文](../DETAIL.zh.md) · [English](../DETAIL.en.md) · các ngôn ngữ khác ở `docs/DETAIL.<locale>.md`

## Hạn chế đã biết

- Chỉ đọc: plugin không cung cấp chỉnh sửa, lưu, tạo hay xóa; loại tệp nào có thể xem trước do bản xem trước gốc của DSH quyết định.
- Chia khung là khả năng của DSH: **tối đa hai khung mỗi phiên**, dùng ngưỡng và độ rộng của chính máy chủ; plugin không tự triển khai độ rộng cây có thể kéo.
- Trạng thái ghim được ghi nhớ theo phiên, nhưng tệp đang mở trong bản xem trước không được khôi phục qua các lần khởi động lại (máy chủ không lưu bền tham số điều hướng tab).
- Nâng cấp từ 0.3.x (bản từng có tab "Xem trước mã" riêng) sẽ tự động đóng tab xem trước cũ một lần.

## Tham gia thảo luận

Có câu hỏi, ý tưởng, hay chỉ muốn trò chuyện về plugin DSH? Hãy tham gia nhóm QQ LaravelAdmin: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="Mã QR nhóm QQ LaravelAdmin"></a>

## Ủng hộ dự án

Nếu Bàn làm việc tệp của không gian làm việc giúp ích cho bạn, bạn có thể mời tác giả một ly cà phê. Việc quyên góp hoàn toàn tự nguyện và **không bao giờ thay đổi giấy phép, tính năng hay bản cập nhật**.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Mã QR Alipay"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="Mã QR WeChat Pay"></a>
</p>

> Hộp thoại tương tự nằm trong plugin: ♥ trên dải tab cây → "Giới thiệu & ủng hộ", với phiên bản và cả hai kho. Nhấp vào mã QR sẽ phóng to nó ngay trong DSH.

## Giấy phép

[MIT](../LICENSE) © 2026 zhangshiping
