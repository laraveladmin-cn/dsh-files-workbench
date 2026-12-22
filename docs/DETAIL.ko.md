<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · **한국어** · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![스크린샷: 왼쪽에 고정된 디렉터리 트리, 오른쪽에 DSH 기본 코드 미리보기, 기본적으로 파일마다 탭 하나](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-pinned.en.webp)

| ② 워크스페이스 트리 메뉴 | ③ 선택 후 마우스 오른쪽 버튼 |
| --- | --- |
| ![스크린샷: 워크스페이스 트리 메뉴에 고정, 새 탭/제자리 미리보기, 숨김 파일 표시, 일곱 가지 기능 스위치, 소개 및 지원](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-menu.en.webp) | ![스크린샷: 코드를 선택한 뒤 마우스 오른쪽 버튼 메뉴에 세 항목 — 선택 항목 복사 / 새 대화에 붙여넣기 / 최근 대화에 붙여넣기](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-selection.en.webp) |

| ④ 인용이 대화 입력창으로 | ⑤ 용량 초과 파일 분할 미리보기 |
| --- | --- |
| ![스크린샷: 코드 인용이 대화 입력창에 캡슐로 표시되며 초안으로만 남고 자동 전송되지 않음](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-chat.en.webp) | ![스크린샷: 용량 초과 파일 분할 미리보기, 세그먼트마다 256 KiB만 읽고 이전/다음 세그먼트, 바이트로 이동, 이 세그먼트 복사](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-segmented.en.webp) |

**워크스페이스 파일 워크벤치**는 또 하나의 파일 브라우저가 아니라 DeepSeek Harness 자체 '파일' 페이지를 강화합니다. 페이지 헤더에 **워크스페이스 트리 아이콘** 하나를 추가하고, 그 메뉴에 고정·새 탭 미리보기·제자리 미리보기·숨김 파일 및 폴더 표시·소개 및 지원 다섯 항목을 넣습니다(미리보기 방식 두 줄은 고정 중에만 표시됩니다). 트리를 열면 핀이 켜지고 오른쪽 사이드바가 두 칸으로 나뉘며, 파일을 클릭하면 DSH 기본 미리보기로 넘어갑니다. 기본적으로 편집기처럼 파일마다 새 미리보기 탭에서 열리고, 한 번의 클릭으로 탭 하나를 제자리에서 바꾸는 방식으로 되돌릴 수 있습니다. 경로, 새로고침, 검색, VS Code 메뉴는 그대로 유지됩니다.

## 기능

- **JSON 미리보기(접기 및 JSON5, 기본 켜짐)**: `.json`/`.jsonc`/`.json5`를 접을 수 있는 JSON 트리로 엽니다(루트 펼침, 중첩 컨테이너 접힘, 모두 펼치기/접기). 소스 보기로 전환해 JSON5 구문 강조를 확인하고, 엄격한 `.json`에는 JSON5 대체 보기가 있습니다. 검색, 선택, 자동 새로 고침을 지원하며 메뉴에서 끌 수 있습니다.
- **설정 파일 강조 표시(기본 켜짐)**: `.env.example`, `.env.local`, `.env.production` 같은 `.env.*` 템플릿과 `.gitignore` / `.gitignore.example`을 읽기 전용 강조 보기로 엽니다(주석, 키, `=`, 값, 따옴표, `export`; 주석, 부정 `!`, 디렉터리 `/`, glob, 이스케이프); `.env`는 계속 호스트 미리보기를 사용하고 `config.example` 같은 알 수 없는 `*.example` 이름은 일반 텍스트로 남습니다. 메뉴의 **설정 파일 강조 표시** 행으로 끌 수 있습니다.
- **파일 관리(기본 켜짐)**: 작업 공간 트리의 파일/폴더 상황 메뉴에 **파일에서 찾기…**, **파일에서 바꾸기…**(폴더) 및 **이름 바꾸기…**, **삭제…**(파일/폴더)가 추가됩니다. 찾기는 선택한 폴더를 재귀적으로 검사하고 기본적으로 일반 의존성/빌드 폴더와 `.gitignore`를 건너뛰며(무시/숨김 항목 표시 전환 가능), 대소문자·단어 전체·정규식·include/exclude glob을 지원하고 결과를 파일별로 묶어 미리 보기 줄로 이동합니다. 바꾸기는 먼저 영향 파일을 미리 보기하고 파일별 버전 보호와 줄바꿈/BOM을 유지합니다. 삭제는 기본적으로 시스템 휴지통으로 이동하며 휴지통을 쓸 수 없을 때만 명시적 확인 후 영구 삭제를 요청합니다. 이름 바꾸기/삭제 후 열린 미리 보기 탭이 동기화됩니다. 메뉴의 **파일 관리** 스위치로 기능 전체를 끌 수 있습니다.
- **코드 접기 미리보기(기본 켜짐)**: JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, Blade 템플릿(`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML, Vue 등의 코드 파일이 기존 미리보기에서 바로 접기/펼치기로 열립니다. 호스트의 HTML 렌더링 보기는 '열기 방식'에서 계속 사용할 수 있고, Blade는 `@if`, `@foreach`, `@section` 같은 블록 지시문을 접습니다. 메뉴의 '코드 접기 미리보기' 스위치로 끌 수 있습니다.
- **기본 페이지 확장**: '파일' 페이지를 대체하거나 다시 그리지 않고 진입 아이콘 하나와 그 메뉴만 주입합니다. 고정 행은 '고정'으로 표시되고 오른쪽에 '고정됨 / 고정 안 됨' 상태가 붙습니다.
- **열면 즉시 고정**: 트리 탭이 나타나면 핀이 켜지고 사이드바가 두 칸으로 나뉩니다(왼쪽 트리, 오른쪽 미리보기). 핀 상태는 세션별로 기억되며 수동으로 해제한 상태가 조용히 다시 켜지지 않습니다.
- **기본 미리보기**: Markdown 렌더링, 구문 강조, 이미지 / PDF / Office 모두 호스트 자체 미리보기 유형을 사용합니다. 플러그인은 파일 내용을 읽거나 변환하지 않습니다.
- **기본은 편집기처럼 새 탭**: 파일을 클릭할 때마다 새 미리보기 탭이 열리고 기존 탭은 그대로 유지됩니다. 열려 있는 파일을 클릭하면 그 탭으로 포커스만 이동합니다. 분할 시 호스트가 넣어 주는 기본 페이지를 차지하는 것은 첫 미리보기뿐입니다.
- **필요할 때 제자리 교체**: 아이콘 메뉴에서 **제자리 미리보기**를 선택하면 미리보기 탭 하나의 내용이 바뀌는 이전 동작으로 돌아갑니다(두 행은 독립적이며 체크 표시가 현재 모드를 보여 줍니다. 고정 중에만 의미가 있습니다). 이 모드에서도 **⌘/Ctrl 클릭**으로 새 탭이 열립니다. 모드는 세션별로 기억됩니다.
- **새로고침 후에도 동작**: 페이지를 새로고침하거나 DSH를 재시작하면 호스트가 두 칸 레이아웃을 복원하지만 플러그인 메모리는 비어 있습니다. 파일을 열기 전에 플러그인은 이미 그려진 칸을 채택하고(페이지 구조만 읽고 호스트 레이아웃 저장소는 절대 건드리지 않음) 클릭이 그 칸으로 들어가게 합니다. 칸이 합쳐져 있었다면 다시 분할합니다.
- **채팅 링크는 미리보기 칸으로 바로 연결**: 고정 중에는 AI 대화에서 파일을 열면(줄 번호 참조 포함) 파일이 트리 칸에서 잠깐 깜빡인 뒤 옮겨지는 대신 미리보기 칸에서 바로 열립니다. 칸이 하나뿐이면 플러그인이 칸을 분할하고 새 칸에서 파일을 바로 엽니다. 대화 속 웹 링크(HTTP/HTTPS, 호스트가 브라우저 탭으로 여는 링크)도 오른쪽 미리보기 칸으로 열려 왼쪽 고정 트리를 가리지 않습니다.
- **숨김 파일 및 폴더 표시**: 메뉴에서 선택하면 트리가 `.git`, `.trae`, `.DS_Store`처럼 점으로 시작하는 숨김 파일과 디렉터리를 즉시 나열하고, 선택을 해제하면 즉시 숨깁니다. 호스트 검색 바의 눈 모양 버튼과 같은 선택이며(워크스페이스별로 기억되고 새로고침 후에도 유지), 메뉴의 체크 상태는 항상 호스트의 스위치와 일치합니다.
- **한 번 클릭으로 위치 표시**: 고정 중에는 미리보기 헤더에 조준 버튼이 생깁니다. 클릭하면 고정된 트리가 해당 파일까지 펼쳐지고 보이는 위치로 스크롤되며 행 전체가 강조 표시됩니다. 접힌 폴더는 단계별로 열립니다. 고정을 해제하면 버튼이 사라집니다.
- **선택 영역 작업**: 미리보기에서 텍스트를 선택한 뒤 마우스 오른쪽 버튼을 누르면 **선택 항목 복사**, **새 대화에 붙여넣기**, **최근 대화에 붙여넣기**를 사용할 수 있습니다(초안만 채우고 자동으로 보내지 않음). 코드와 일반 텍스트 미리보기는 정확한 줄/열 범위를 인용하고, Markdown, PDF, Office 미리보기는 파일 경로(PDF/Office의 경우 페이지 범위 포함)를 인용하며 줄 번호는 만들지 않습니다. 용량을 넘는 파일의 **분할 미리보기**는 화면에 보이는 본문만 인용합니다(줄 번호 여백 없음, 강제 줄바꿈 지점에 가짜 줄바꿈 없음). **Excel / CSV / TSV**는 DOM 선택이 없는 캔버스로 그려지므로 셀을 선택하고 **⌘/Ctrl+C**로 복사한 뒤 제목 표시줄의 작업 그룹에서 `tsv` 펜스 인용으로 붙여넣으세요. 새로 복사한 내용이 없으면 파일 경로만 인용합니다. HTML(격리 iframe)과 이미지는 계속 경로만 참조하며, 기본 HTML 미리보기는 선택 내용을 대화로 넘길 수 없습니다. 웹 페이지에는 커뮤니티 플러그인 **`dsh-builtin-browser`**(`dsh plugin --profile desktop add dsh-builtin-browser`) 설치를 권장합니다.
- **소개 및 지원**: 아이콘 메뉴의 마지막 항목은 어떤 플러그인인지 알려 주는 대화상자를 엽니다. QQ 그룹, 작성자의 Alipay / WeChat 후원 QR 코드, 플러그인 버전, GitHub / Gitee 저장소가 표시됩니다. 하단의 **플러그인 정보 ›**는 DSH 플러그인 관리에서 이 번들의 페이지를 열어 활성화/비활성화/설정을 할 수 있게 합니다. QR 코드는 브라우저를 열지 않고 DSH 안에서 비율을 유지한 채 확대됩니다.
- **19개 UI 언어**: 오른쪽에서 왼쪽으로 쓰는 아랍어를 포함해 DSH 언어를 실시간으로 따릅니다. 배포물은 단일 `dist/client.js`이며 빌드 단계나 추가 런타임 의존성이 없습니다.

## 설치

- **마켓플레이스**: DSH 플러그인 마켓에서 `dsh-files-workbench`를 검색한 뒤 플러그인 목록에서 활성화합니다.
- **CLI**: `dsh plugin --profile <profile> add dsh-files-workbench` (프로필은 무엇이든 가능하며, 실행 후 DSH를 재시작하세요).
- **로컬 폴더**: DSH → Plugins → 플러그인 추가 → 이 저장소를 선택합니다. 또는 에이전트가 이 폴더로 `plugin_manager`의 `install_bundle`을 호출하도록 합니다.
- 설치 또는 업그레이드 후에는 새 클라이언트 번들이 로드되도록 DSH를 재시작하거나(macOS에서 `Cmd+Q`를 누른 뒤 다시 열기) 새로고침(`Cmd+R`)하세요.

## 사용법

1. 오른쪽 사이드바를 열고 **+**를 클릭한 뒤 가이드 페이지에서 기본 **워크스페이스 파일** 카드를 선택합니다(플러그인은 자체 카드를 추가하지 않습니다).
2. 핀이 자동으로 켜지고 오른쪽 사이드바가 두 칸으로 나뉩니다(이미 두 칸이거나 공간이 부족하면 호스트의 배치 규칙을 따릅니다).
3. 트리에서 파일을 클릭 → DSH 기본 미리보기로 열립니다(기본적으로 새 미리보기 탭).
4. 다른 파일을 클릭 → 탭이 하나 더 열리고 이전 탭은 모두 유지됩니다. 열려 있는 파일을 클릭하면 그 탭으로 포커스만 이동합니다. 탭 하나를 제자리에서 바꾸는 방식으로 되돌리려면 **워크스페이스 트리 아이콘** 메뉴를 열고 **제자리 미리보기**를 선택합니다(이 모드에서도 ⌘/Ctrl 클릭으로 새 탭이 열립니다). 되돌리려면 **파일마다 새 탭**을 선택합니다.
5. 고정 중에는 미리보기 헤더의 조준 버튼을 클릭하면 트리가 해당 파일까지 펼쳐지고 행 전체가 강조 표시됩니다(접힌 폴더는 단계별로 열립니다).
6. 숨김 파일도 보이게 하려면: **워크스페이스 트리 아이콘** 메뉴를 열고 **숨김 파일 및 폴더 표시**를 선택하세요. 트리가 점으로 시작하는 숨김 파일과 디렉터리를 즉시 나열합니다. 선택을 해제하면 필터가 다시 적용됩니다.
7. 호스트 동작으로 돌아가려면 메뉴에서 **고정**(오른쪽에 '고정됨' 표시)을 선택합니다. 다시 선택하면 다시 고정됩니다. 메뉴의 마지막 항목인 **소개 및 지원**에서 피드백 대화상자를 열 수 있습니다.

## 보안 및 개인정보

- 읽기 전용: 플러그인에는 쓰기 기능이 없으며 호스트의 파일 권한을 변경하지 않습니다.
- 파일 내용을 읽지 않습니다. 파일 주소를 기본 미리보기에 넘길 뿐이며, 워크스페이스와 권한 검사는 호스트가 수행합니다.
- 어떤 데이터도 수집하거나 업로드하지 않습니다. 고정 상태와 미리보기 방식 기억은 로컬 `localStorage`에만 저장됩니다.

## 호환성

- DSH `>= 0.2.2-rc.5`가 필요합니다.
- **플랫폼**: macOS, Windows, Linux에서 DSH가 실행되는 곳이면 어디서나 동작합니다. 이 플러그인은 순수 클라이언트 측 JavaScript입니다. 네이티브 모듈도, OS별 코드도, 추가 런타임 의존성도 없습니다(단축키: macOS에서는 ⌘, Windows와 Linux에서는 Ctrl).
- 공개된 오른쪽 사이드바 API만 사용하며, 호스트 UI를 대체하거나 다른 플러그인에 간섭하지 않습니다.

## 토론 참여

QQ 그룹: **391528810** — 스캔해서 참여하세요.

버전 0.15.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). README의 '프로젝트 후원' 섹션에 작성자의 후원 QR 코드가 있습니다. 파일 헤더 아이콘 메뉴의 **소개 및 지원**에서 같은 대화상자를 열 수 있고 QR 코드는 그 자리에서 확대됩니다. 대화상자의 **플러그인 정보 ›**는 DSH 플러그인 관리에서 이 플러그인의 페이지를 열어 활성화/비활성화/설정을 할 수 있게 합니다.

## 지원

| 소개 및 지원 | 앱 안에서 확대한 QR 코드 |
| --- | --- |
| ![소개 및 지원 대화상자](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/support.en.png) | ![확대한 QR 코드](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/zoom.en.png) |

[![LaravelAdmin QQ 그룹 QR 코드](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

| Alipay | WeChat Pay |
| --- | --- |
| [![Alipay QR 코드](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![WeChat Pay QR 코드](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |
