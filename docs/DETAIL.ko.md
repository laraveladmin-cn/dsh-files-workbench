<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · **한국어** · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![기본 '워크스페이스 파일' 페이지 헤더에 추가된 워크스페이스 트리 아이콘 하나와 고정·후원 및 지원·미리보기 모드가 담긴 그 메뉴, 오른쪽 칸은 DSH 기본 미리보기 탭 두 개](images/window.en.png)

**워크스페이스 파일 워크벤치**는 또 하나의 파일 브라우저가 아닙니다. DeepSeek Harness 기본 '워크스페이스 파일' 페이지를 확장하는 플러그인입니다. 그 페이지 헤더 오른쪽에 **워크스페이스 트리 아이콘** 하나만 추가하며, 그 메뉴에는 고정 / 고정 해제, 후원 및 지원, 미리보기 모드가 들어 있습니다. 트리가 열리면 핀이 자동으로 켜지고 오른쪽 사이드바가 두 칸으로 나뉘며, 파일을 클릭하면 DSH 기본 미리보기로 표시됩니다. 기본적으로 편집기처럼 파일마다 새 미리보기 탭이 열리고, 한 번의 클릭으로 단일 탭 제자리 교체로 되돌릴 수 있습니다. 경로, 새로고침, 검색, VS Code 메뉴는 그대로입니다.

## 기능

- **기본 페이지 확장**: '파일' 페이지를 대체하거나 다시 그리지 않고 아이콘 하나와 그 메뉴만 주입합니다.
- **열면 즉시 고정**: 트리 탭이 보이는 순간 핀이 켜지고 사이드바가 분할됩니다(왼쪽 트리, 오른쪽 미리보기). 핀 상태는 세션별로 기억됩니다.
- **기본 미리보기**: Markdown 렌더링, 구문 강조, 이미지 / PDF / Office는 모두 호스트 자체 미리보기 유형으로 처리됩니다. 플러그인은 파일을 읽거나 변환하지 않습니다.
- **기본은 편집기식 새 탭**: 클릭한 파일마다 새 미리보기 탭이 열리고 이미 열린 탭은 유지됩니다. 열린 파일을 클릭하면 해당 탭에 포커스만 맞춥니다. 호스트가 미리 준비한 페이지는 첫 미리보기만 차지합니다.
- **필요할 때 제자리 교체**: 아이콘 메뉴에서 미리보기 모드 줄을 **현재 탭에서 미리보기**로 전환하면 내용을 교체하는 단일 미리보기 탭으로 돌아갑니다. 이 모드에서도 ⌘/Ctrl 클릭은 새 탭을 엽니다. 모드는 세션별로 기억됩니다.
- **한 번의 클릭으로 표시**: 고정된 상태에서는 미리보기 헤더에 조준 버튼이 표시됩니다. 이 버튼을 누르면 고정된 트리가 해당 파일까지 펼쳐지고, 화면에 보이도록 스크롤되며 행 전체가 강조됩니다. 접힌 폴더는 단계별로 열리고, 고정을 해제하면 버튼이 사라집니다.
- **후원 및 지원**: 아이콘 메뉴의 두 번째 항목 '후원 및 지원'은 어떤 플러그인에 속한 것인지(워크스페이스 파일 워크벤치) 알려주는 대화상자를 열며, QQ 그룹, Alipay / WeChat Pay 후원 QR 코드, 플러그인 버전, GitHub / Gitee 저장소를 함께 표시합니다. 하단의 **플러그인 정보 ›** 버튼을 누르면 DSH 플러그인 관리 페이지에서 이 플러그인의 페이지가 열리며, 여기서 활성화/비활성화/설정을 할 수 있습니다. QR 코드는 브라우저 대신 DSH 안에서 확대됩니다.
- **19개 인터페이스 언어**: DSH 언어 설정을 따르며 아랍어처럼 오른쪽에서 왼쪽으로 쓰는 언어도 지원합니다. 빌드 없음, 추가 의존성 없음.

## 사용법

1. 오른쪽 사이드바를 열고 **+**를 클릭한 뒤 가이드 페이지에서 **고정 파일 트리**를 선택합니다.
2. 핀이 자동으로 켜지고 오른쪽 사이드바가 두 칸으로 나뉩니다(이미 두 칸이거나 공간이 부족하면 호스트의 배치 규칙을 따릅니다).
3. 트리에서 파일을 클릭 → DSH 기본 미리보기로 열립니다(기본적으로 새 미리보기 탭).
4. 다른 파일을 클릭 → 새 탭이 열리고 이전 탭은 유지됩니다. 열린 파일을 클릭하면 해당 탭에 포커스만 맞춥니다. 단일 탭 제자리 교체로 돌아가려면 헤더의 **워크스페이스 트리 아이콘** 메뉴를 열고 미리보기 모드 줄을 **현재 탭에서 미리보기**로 전환하세요(이 모드에서도 ⌘/Ctrl 클릭은 새 탭을 엽니다).
5. 고정된 상태에서 미리보기 헤더의 조준 버튼을 누르면 고정된 트리가 해당 파일까지 펼쳐지고 행 전체가 강조됩니다(접힌 폴더는 단계별로 열립니다).
6. 메뉴에서 **트리 고정**의 체크를 해제하면 기본 동작으로 돌아가고, 다시 체크하면 다시 고정됩니다. 메뉴의 두 번째 항목 '후원 및 지원'은 피드백 대화상자를 엽니다.

## 보안 및 개인정보

- 읽기 전용: 플러그인에는 쓰기 기능이 없으며 호스트의 파일 권한을 바꾸지 않습니다.
- 워크스페이스 파일 내용을 일절 읽지 않습니다: 파일 주소를 기본 미리보기에 전달할 뿐이며, 경계와 권한 확인은 호스트가 그대로 수행합니다.
- 데이터 수집이나 전송이 없습니다. 핀 상태와 미리보기 칸 기억은 로컬 `localStorage`에만 저장됩니다.

## 호환성

- DSH `>= 0.2.2-rc.5`가 필요합니다.
- 호스트의 공개 오른쪽 사이드바 API만 사용하며, 호스트 UI를 대체하거나 다른 플러그인을 방해하지 않습니다.

## 토론 참여

QQ 그룹: **391528810** — 스캔해서 참여하세요.

[![LaravelAdmin QQ 그룹 QR 코드](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

버전 0.8.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). README의 '프로젝트 후원' 섹션에도 작성자 후원 QR 코드가 있습니다. 파일 페이지 헤더 아이콘 메뉴의 '후원 및 지원'은 같은 대화상자를 DSH 안에서 열며 QR 코드는 그 안에서 확대됩니다. 대화상자 하단의 '플러그인 정보 ›' 버튼을 누르면 DSH 플러그인 관리 페이지에서 이 플러그인의 페이지가 열리며, 여기서 활성화/비활성화/설정을 할 수 있습니다.
