<!--LANG_SWITCH--> [简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · **Tiếng Việt**

![Hai tab: cây tệp không gian làm việc và bản xem trước mã](images/split.en.png)

**Bàn làm việc tệp của không gian làm việc** ghim tab cây "Tệp không gian làm việc" ở thanh bên phải DSH và giữ nội dung tệp trong tab "Xem trước mã" riêng. Nhấp vào tệp trong cây chỉ cập nhật bản xem trước — tab cây không bao giờ bị thay thế. Nhấp vào ghim trên tiêu đề tab cây sẽ chia thanh bên để cây và bản xem trước nằm cạnh nhau. Chỉ đọc, không phụ thuộc thêm, với 19 ngôn ngữ giao diện.

## Tính năng

- **Cây tệp được ghim**: cây thư mục không gian làm việc gốc dưới dạng tab trang; nhấp vào tệp không bao giờ thay thế nó.
- **Xem trước tại chỗ**: nhấp lần lượt từng tệp — cùng tab xem trước cập nhật tại chỗ thay vì xếp chồng.
- **Ghim = chia đôi**: một cú nhấp chia thanh bên và đặt bản xem trước trống ở khung thứ hai; bỏ ghim vẫn giữ bản xem trước ở đó để tái sử dụng.
- **Chỉ đọc theo thiết kế**: không ghi, đổi tên hay xóa; việc đọc đi qua khả năng `workspaceFiles` của máy chủ và nằm trong không gian làm việc.
- **Theo ngôn ngữ giao diện**: văn bản cho 19 ngôn ngữ giao diện, bao gồm bố cục phải-sang-trái cho tiếng Ả Rập.

## Cách sử dụng

1. Mở thanh bên phải và nhấp **+** ở trên cùng; hướng dẫn hiển thị hai thẻ **Tệp không gian làm việc** và **Xem trước mã**.
2. Nhấp **Tệp không gian làm việc** để mở cây, rồi nhấp vào bất kỳ tệp nào để xem trong tab xem trước.
3. Để xem cạnh nhau, nhấp vào ghim ở bên trái tiêu đề tab cây; thanh bên chia đôi và các cú nhấp tệp tiếp theo sẽ mở ở khung xem trước.

## An toàn và quyền riêng tư

- Chỉ đọc: plugin không cung cấp khả năng ghi và không thay đổi quyền tệp của máy chủ.
- Việc đọc dùng khả năng của máy chủ gắn với phiên và không bao giờ đọc nội dung ngoài không gian làm việc.
- Không thu thập hay tải lên bất cứ điều gì; cờ ghim chỉ nằm trong `localStorage` cục bộ.

## Khả năng tương thích

- Yêu cầu DSH `>= 0.2.2-rc.5`.
- Chỉ dùng API thanh bên phải công khai của máy chủ; không thay thế UI của máy chủ và không can thiệp vào plugin khác.

## Tham gia thảo luận

Nhóm QQ: **391528810** — quét để tham gia.

[![Mã QR nhóm QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Nếu bàn làm việc này giúp ích cho bạn, mục “Ủng hộ dự án” trong README có mã QR quyên góp của tác giả; nút ♥ trên thanh tiêu đề tab cây mở cùng thông tin đó ngay trong DSH.
