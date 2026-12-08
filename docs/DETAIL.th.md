<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · **ไทย** · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![แถบชื่อเรื่องของหน้าไฟล์ดั้งเดิมมีไอคอนปักหมุดและสนับสนุนเพิ่ม; บานหน้าต่างขวาคือตัวอย่างดั้งเดิมของ DSH](images/window.en.png)

**เวิร์กเบนช์ไฟล์ของพื้นที่ทำงาน** ไม่ใช่เบราว์เซอร์ไฟล์อีกตัว: มันเสริมหน้า “ไฟล์” ของ DeepSeek Harness เอง โดยเพิ่มเพียงสองไอคอนลงในแถบชื่อเรื่องของหน้านั้น — **📌 ปักหมุด** และ **♥ เกี่ยวกับและสนับสนุน** การเปิดแผนผังจะทำให้การปักหมุดสว่างขึ้นและแบ่งแถบด้านข้างขวาเป็นสองบานหน้าต่าง; การคลิกไฟล์จะส่งไฟล์นั้นให้ตัวอย่างดั้งเดิมของ DSH และการคลิกไฟล์อื่นจะแทนที่เนื้อหาในแท็บเดียวกัน พาธ รีเฟรช ค้นหา และเมนู VS Code ยังคงไม่ถูกแตะต้อง

## คุณสมบัติ

- **หน้าเดิมที่ถูกเสริม**: ไม่มีการแทนที่หรือวาดหน้า “ไฟล์” ใหม่ — มีเพียงการฉีดไอคอนสองไอคอนเท่านั้น
- **ปักหมุดเมื่อเปิด**: เมื่อแท็บแผนผังปรากฏ การปักหมุดจะสว่างขึ้นและแถบด้านข้างแบ่งออก (แผนผังซ้าย ตัวอย่างขวา); สถานะการปักหมุดถูกจำไว้ต่อเซสชัน
- **ตัวอย่างดั้งเดิม**: การเรนเดอร์ Markdown การไฮไลต์ไวยากรณ์ รูปภาพ / PDF / Office ล้วนใช้ชนิดตัวอย่างของโฮสต์เอง; ปลั๊กอินไม่อ่านหรือแปลงเนื้อหาไฟล์เลย
- **แทนที่ในตำแหน่งเดิม**: แต่ละบานหน้าต่างเก็บแท็บตัวอย่างหนึ่งแท็บ ดังนั้นการสลับไฟล์จึงเปลี่ยนเนื้อหาโดยไม่ทำให้แท็บกองทับหรือแผนผังขยับ
- **แสดงด้วยคลิกเดียว**: เมื่อปักหมุดอยู่ แถบชื่อเรื่องของตัวอย่างมีปุ่มเล็ง คลิกแล้วจะขยายแผนผังที่ปักหมุดไปยังไฟล์นั้น เลื่อนให้เห็นและไฮไลต์ทั้งแถว โฟลเดอร์ที่พับอยู่จะเปิดทีละระดับ และเมื่อยกเลิกการปักหมุดปุ่มจะหายไป
- **เกี่ยวกับและสนับสนุน**: ♥ เปิดกล่องโต้ตอบที่ระบุว่ากล่องโต้ตอบนี้เป็นของปลั๊กอินใด พร้อมกลุ่ม QQ คิวอาร์โค้ดรับบริจาค Alipay / WeChat เวอร์ชันปลั๊กอิน และที่เก็บ GitHub / Gitee; **รายละเอียดปลั๊กอิน ›** ที่ด้านล่างเปิดหน้าของปลั๊กอินนี้ในแผง **Plugins** ของ DSH เพื่อเปิดใช้งาน ปิดใช้งาน หรือกำหนดค่า; คิวอาร์โค้ดขยายภายใน DSH แทนการเปิดเบราว์เซอร์
- **19 ภาษาของอินเทอร์เฟซ** ตามภาษาของ DSH รวมถึงภาษาอาหรับที่เขียนจากขวาไปซ้าย; ไม่มีขั้นตอนบิลด์ ไม่มีดีเพนเดนซีเพิ่มเติม

## การใช้งาน

1. เปิดแถบด้านข้างขวา คลิก **+** แล้วเลือกการ์ด **แผนผังไฟล์แบบปักหมุด** ในหน้าแนะนำ
2. การปักหมุดสว่างอัตโนมัติและแถบด้านข้างขวาแบ่งเป็นสองบานหน้าต่าง (หากมีสองบานหน้าต่างอยู่แล้วหรือพื้นที่ไม่พอ จะใช้กฎการจัดวางของโฮสต์)
3. คลิกไฟล์ในแผนผัง → ไฟล์เปิดในตัวอย่างดั้งเดิมของ DSH
4. คลิกไฟล์อื่น → ตัวอย่างถูกแทนที่ในตำแหน่งเดิมและแผนผังยังปักหมุดอยู่
5. เมื่อปักหมุดอยู่ ให้คลิกปุ่มเล็งในแถบชื่อเรื่องของตัวอย่างเพื่อขยายแผนผังที่ปักหมุดไปยังไฟล์นั้นและไฮไลต์ทั้งแถว (โฟลเดอร์ที่พับอยู่จะเปิดทีละระดับ)
6. คลิกปักหมุดเพื่อยกเลิกและได้พฤติกรรมของโฮสต์คืน; คลิกอีกครั้งเพื่อปักหมุดใหม่ ♥ เปิด “เกี่ยวกับและสนับสนุน”

## ความปลอดภัยและความเป็นส่วนตัว

- อ่านอย่างเดียว: ปลั๊กอินไม่มีความสามารถในการเขียนและไม่เปลี่ยนสิทธิ์ไฟล์ของโฮสต์
- ปลั๊กอินไม่อ่านเนื้อหาไฟล์เลย: ส่งเฉพาะที่อยู่ไฟล์ให้ตัวอย่างดั้งเดิม ซึ่งยังคงใช้การตรวจสอบพื้นที่ทำงานและสิทธิ์ของโฮสต์
- ไม่มีการเก็บหรืออัปโหลดข้อมูล; สถานะการปักหมุดและความจำของบานหน้าต่างตัวอย่างอยู่ใน `localStorage` ภายในเครื่องเท่านั้น

## ความเข้ากันได้

- ต้องใช้ DSH `>= 0.2.2-rc.5`
- ใช้เฉพาะ API แถบด้านข้างขวาสาธารณะ; ไม่แทนที่ UI ของโฮสต์และไม่รบกวนปลั๊กอินอื่น

## ร่วมพูดคุย

กลุ่ม QQ: **391528810** — สแกนเพื่อเข้าร่วม

[![คิวอาร์โค้ดกลุ่ม QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

เวอร์ชัน 0.7.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench) ส่วน “สนับสนุนโครงการ” ใน README มีรหัสบริจาคของผู้เขียน; ไอคอน ♥ ในแถบชื่อเรื่องของหน้าไฟล์เปิดกล่องโต้ตอบเดียวกันภายใน DSH ซึ่งคิวอาร์โค้ดสามารถขยายได้ในตำแหน่งเดิม **รายละเอียดปลั๊กอิน ›** ในกล่องโต้ตอบจะเปิดหน้าของปลั๊กอินนี้ในแผง **Plugins** ของ DSH เพื่อให้เปิดใช้งาน ปิดใช้งาน หรือกำหนดค่าได้
