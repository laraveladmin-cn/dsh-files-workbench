<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · **Tiếng Việt**

![Cây tệp đã ghim bên trái, bản xem trước gốc của DSH bên phải](images/window.en.png)

**Bàn làm việc tệp của không gian làm việc** đặt một tab cây "Tệp không gian làm việc" được ghim vĩnh viễn vào thanh bên phải của DSH. Mở tab sẽ tự bật ghim và chia thanh bên thành hai khung; nhấp vào một tệp sẽ mở nó trong bản xem trước tệp của chính DeepSeek Harness (hiển thị Markdown, tô sáng mã, hình ảnh, PDF, Office), và nhấp vào tệp khác sẽ thay thế bản xem trước ngay tại chỗ. Cây không bao giờ dịch chuyển, plugin không bao giờ tự vẽ trình xem, và tối đa hai khung mỗi phiên được sử dụng.

## Tính năng

- **Cây tệp được ghim**: cây thư mục không gian làm việc gốc dưới dạng một tab trang; nhấp vào tệp không bao giờ thay thế nó.
- **Ghim khi mở**: mở tab sẽ bật ghim và chia thanh bên; trạng thái ghim được ghi nhớ theo phiên.
- **Xem trước gốc**: tệp được hiển thị bởi các loại xem trước của chính DeepSeek Harness, nên Markdown, mã tô sáng cú pháp, hình ảnh, PDF và tệp Office đều hoạt động mà không cần plugin đọc hay chuyển đổi bất cứ thứ gì.
- **Cập nhật tại chỗ**: một tab xem trước cho mỗi khung — nhấp vào tệp khác sẽ thay thế nội dung thay vì chồng thêm tab.
- **Giới thiệu & ủng hộ**: ♥ trên dải tab cây hiển thị nhóm QQ, mã QR quyên góp, phiên bản plugin và các kho GitHub / Gitee; mã QR phóng to ngay trong DSH thay vì mở tab trình duyệt.
- **Theo ngôn ngữ giao diện**: nội dung cho 19 ngôn ngữ giao diện, bao gồm bố cục từ phải sang trái cho tiếng Ả Rập.

## Cách sử dụng

1. Mở thanh bên phải và nhấp **+** ở trên cùng; trang hướng dẫn hiển thị thẻ **Cây tệp đã ghim**.
2. Nhấp vào thẻ đó: tab cây mở ra, ghim bật sáng và thanh bên chia thành hai khung.
3. Nhấp một tệp trong cây → bản xem trước gốc của DSH mở tệp ở khung bên phải.
4. Nhấp tệp khác → bản xem trước được thay thế tại chỗ; cây vẫn được ghim.
5. Bỏ ghim bằng ghim trên tiêu đề tab; nhấp lại (hoặc mở lại tab plugin) để khôi phục. ♥ mở Giới thiệu & ủng hộ.

## An toàn và quyền riêng tư

- Chỉ đọc: plugin không có khả năng ghi và không thay đổi quyền tệp của máy chủ.
- Plugin hoàn toàn không đọc tệp không gian làm việc: địa chỉ được giao cho bản xem trước của chính máy chủ, nơi áp dụng các kiểm tra không gian làm việc và quyền thông thường.
- Không có gì được thu thập hay tải lên; trạng thái ghim, bộ nhớ khung xem trước và trạng thái hộp thoại nằm trong `localStorage` cục bộ.

## Khả năng tương thích

- Yêu cầu DSH `>= 0.2.2-rc.5`.
- Chỉ dùng các API thanh bên phải công khai của máy chủ; không thay thế UI của máy chủ hay can thiệp vào plugin khác.

## Tham gia thảo luận

Nhóm QQ: **391528810** — quét mã để tham gia.

[![Mã QR nhóm QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Phiên bản 0.4.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). Mục "Ủng hộ dự án" trong README có mã QR quyên góp của tác giả; nút ♥ trên dải tab cây mở cùng hộp thoại đó ngay trong DSH, nơi mã QR phóng to tại chỗ.
