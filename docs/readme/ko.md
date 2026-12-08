# 워크스페이스 파일 워크벤치 · dsh-files-workbench

**DeepSeek Harness의 '파일' 페이지를 다시 그리지 않고, 그 페이지 자체의 헤더에 📌 고정과 ♥ 지원 두 아이콘만 추가합니다. 트리를 열면 핀이 켜지고 오른쪽 사이드바가 두 칸으로 나뉘며, 파일을 클릭하면 DSH 기본 미리보기로 표시되고 다음 클릭에서 같은 탭 안에서 내용이 제자리에서 교체됩니다. 트리는 절대 움직이지 않으며 Markdown 렌더링, 코드 하이라이트, 이미지 / PDF / Office 미리보기는 모두 호스트 기본 기능을 그대로 사용합니다.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · **한국어** · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.5.1 · DSH `>= 0.2.2-rc.5` · MIT

## 해결하는 문제

DSH 기본 '파일' 페이지에서는 파일을 열면 트리가 미리보기 옆으로 밀려나고, 다음 파일을 클릭하면 미리보기가 교체됩니다. '트리는 한 칸에 고정하고 다른 칸에서 기본 미리보기를 따라 바꾸는' 레이아웃은 직접 도킹해야 하며, 다음 클릭 한 번에 원래대로 돌아갑니다.

이 플러그인은 아무것도 대체하지 않고 그 틈을 메웁니다:

- **기본 페이지 확장**: 경로, 새로고침, 검색, VS Code 메뉴 등 기본 버튼은 그대로 두고, 헤더 오른쪽에 **📌 고정**(현재 상태 표시)과 **♥ 지원** 두 아이콘만 추가합니다.
- **열면 즉시 고정**: 트리 탭이 나타나는 순간 핀이 켜지고 오른쪽 사이드바가 두 칸으로 나뉩니다 — 왼쪽 트리, 오른쪽 미리보기. 핀 상태는 세션별로 기억됩니다.
- **기본 미리보기**: 파일 내용은 DSH 자체 미리보기 유형으로 렌더링됩니다(Markdown, 코드 구문 강조, 이미지, PDF, Office 등). 플러그인은 파일을 읽지 않고 내용을 변환하지 않으며 쓰기 권한도 요구하지 않습니다.
- **제자리 교체**: 한 칸에는 미리보기 탭이 항상 하나뿐입니다. 다른 파일을 클릭하면 내용이 제자리에서 바뀌므로 탭이 쌓이지 않고 트리도 움직이지 않습니다.
- **소개 및 지원**: ♥는 QQ 그룹 **391528810**, 작성자 후원 QR 코드, 플러그인 버전, GitHub / Gitee 저장소가 담긴 내장 대화상자를 엽니다. QR 코드는 브라우저를 열지 않고 DSH 안에서 확대됩니다.
- **19개 인터페이스 언어**, 빌드 단계 없음, 추가 의존성 없음 — 순수 JavaScript.

## 스크린샷

![빨간 박스: 기본 '파일' 페이지 헤더에 추가된 고정 핀과 지원 아이콘, 오른쪽 칸은 DSH 기본 미리보기](../images/window.en.png)

> 범례: ① 기본 페이지 헤더에 추가된 두 아이콘(📌 고정 / ♥ 소개 및 지원) ② 기본 '워크스페이스 파일' 페이지 — 열면 왼쪽 칸에 고정됩니다. ③ DeepSeek Harness 기본 미리보기 — 파일을 클릭하면 이 칸에서 제자리 교체됩니다.

| 소개 및 지원 | 앱 안에서 확대한 QR 코드 |
| --- | --- |
| ![소개 및 지원 대화상자](../images/support.en.png) | ![확대한 QR 코드](../images/zoom.en.png) |

## 설치

- **플러그인 마켓**: `dsh-files-workbench`를 검색해 설치하고 활성화합니다(아직 마켓에 등록되지 않았다면 아래 로컬 설치를 사용하세요).
- **로컬 디렉터리**: DSH **플러그인** → **플러그인 추가** → 이 저장소 디렉터리를 선택합니다. 또는 에이전트가 `plugin_manager`의 `install_bundle`을 이 디렉터리 절대 경로로 실행하게 합니다.
- **DSH를 재시작**(macOS는 `Cmd+Q`로 종료 후 다시 실행)하거나 페이지를 새로고침(`Cmd+R`)해 새 클라이언트 번들을 로드하세요.

제거: **플러그인** 목록에서 이 플러그인을 삭제하거나 `plugin_manager`의 `remove_bundle`을 실행합니다.

## 사용

1. 오른쪽 사이드바를 열고 상단의 **+**를 클릭한 뒤 가이드 페이지에서 **고정 파일 트리** 카드를 선택합니다.
2. 트리가 열리면서 핀이 자동으로 켜지고 오른쪽 사이드바가 두 칸으로 나뉩니다(이미 두 칸이거나 공간이 부족하면 호스트의 배치 규칙을 따르며 고정은 유지됩니다).
3. 트리에서 파일을 클릭 → 다른 칸에 DSH 기본 미리보기가 열립니다.
4. 다른 파일을 클릭 → 미리보기 내용이 제자리에서 교체되고 트리는 고정된 채로 남습니다.
5. 호스트 동작으로 돌아가려면? 핀을 클릭해 고정을 해제하면 파일 클릭이 기본 동작으로 돌아가고, 다시 클릭하면 다시 고정됩니다.
6. 피드백, 후원 또는 QR 코드: 헤더의 ♥를 클릭합니다.

## 기본 '파일' 페이지와의 관계

- **대체가 아닌 확장**: 자체 페이지 유형도, 직접 그리는 미리보기도, 자체 파일 읽기 로직도 없습니다.
- 유일한 시각적 추가는 기본 파일 페이지 헤더 오른쪽의 두 아이콘입니다. 고정/해제는 레이아웃 배치일 뿐이며, 해제하면 제어권을 완전히 호스트에 돌려줍니다.
- 다른 탭을 차지하지 않고, 다른 플러그인의 DOM을 읽거나 쓰지 않으며, 호스트 권한이나 워크스페이스 경계를 바꾸지 않습니다.

## 구현 방식(기여자를 위해)

- `ctx.slots.inject('sidebar.right.tab.files.actions', …)`로 두 버튼을 기본 파일 페이지 헤더에 주입합니다. 이 슬롯은 기본 files 패키지가 `FilesBody` 안에서 선언하며, 세션별 `absolutePath`를 함께 전달합니다.
- 핀 상태는 `localStorage`(세션/sessionId별)에만 저장되고 기본값은 미고정이며, 아이콘은 `aria-pressed`로 상태를 표현합니다.
- 파일을 클릭해도 플러그인은 기본 동작을 가로막지 않습니다. 호스트가 파일 탭을 연 뒤 `ctx.sidebarRight.openTabs` 스냅샷으로 그것을 찾아 `ctx.sidebarRight.openResource(address, { paneId, replaceTab, revealIfOpened: false })`로 고정 칸에 배치하고, 호스트가 방금 연 복사본을 닫습니다(같은 알림 안에서 레이아웃을 바꾸면 서피스가 깨지므로 `setTimeout` 안에서 처리).
- 칸 분할은 `ctx.sidebarRight.split()`을 쓰고 `openTabs` 차집합으로 새 칸의 시드 탭을 정리합니다. 호스트는 최대 두 칸까지만 허용하므로 공간이 부족하면 플러그인은 분할을 포기하고 호스트의 기본 배치에 맡깁니다.
- 호스트의 공개 API만 사용합니다(슬롯 주입, `openResource` / `split` / `close` / `openTabs` / `mounted`). 파일 내용은 읽지 않고 `remote.workspaceFiles`도 필요하지 않습니다.

## 문서

- [문서 색인](../README.md): 요구사항, 구현, 릴리스 문서의 입구
- [요구사항](../需求文档.md) · [구현 기록](../实现记录.md): 동작 계약, 인수 기준, 검증 기록
- [플러그인 상세 페이지](../DETAIL.ko.md) · [简体中文](../DETAIL.zh.md) · [변경 기록](../../CHANGELOG.md) · [LICENSE](../../LICENSE)

## 토론 참여

QQ 그룹: **391528810** — 스캔해서 참여하세요. 질문, 제안, DSH 플러그인 이야기 모두 환영합니다.

[![LaravelAdmin QQ 그룹 QR 코드](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## 프로젝트 후원

'워크스페이스 파일 워크벤치'가 도움이 되었다면 작성자에게 커피 한 잔을 사 주세요. 후원은 전적으로 자발적이며 오픈소스 라이선스, 기능, 업데이트에 영향을 주지 않습니다.

| Alipay | WeChat Pay |
| --- | --- |
| [![Alipay QR 코드](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![WeChat Pay QR 코드](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

같은 진입점이 플러그인 안에도 있습니다: 파일 페이지 헤더의 ♥ → '소개 및 지원'. 버전, QQ 그룹 QR 코드, 후원 QR 코드가 모두 그 안에 있으며, QR 코드를 클릭하면 브라우저를 열지 않고 DSH 안에서 확대됩니다.

## 라이선스

MIT © 2026 zhangshiping
