<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · **한국어** · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![왼쪽에는 고정된 파일 트리, 오른쪽에는 DSH 기본 미리보기로 파일 열기](images/window.en.png)

**워크스페이스 파일 워크벤치**는 DSH 오른쪽 사이드바에 항상 고정되는 '워크스페이스 파일' 트리 탭을 하나 추가합니다. 열면 핀이 자동으로 켜지고 사이드바가 두 칸으로 나뉘며, 트리에서 파일을 클릭하면 DeepSeek Harness 자체 파일 미리보기로 열립니다(Markdown 렌더링, 코드 하이라이트, 이미지, PDF, Office). 다른 파일을 클릭하면 미리보기는 제자리에서 교체됩니다. 트리는 절대 움직이지 않고, 플러그인이 자체 미리보기를 그리지도 않으며, 세션당 최대 두 칸으로 사용됩니다.

## 기능

- **고정 파일 트리**: 기본 워크스페이스 디렉터리 트리를 페이지 탭으로 만든 것. 파일을 클릭해도 대체되지 않습니다.
- **열면 즉시 고정**: 탭을 열면 핀이 켜지고 사이드바가 분할됩니다. 핀 상태는 세션별로 기억됩니다.
- **기본 미리보기**: 파일은 DeepSeek Harness 자체 미리보기 유형으로 렌더링되므로 Markdown, 구문 강조 코드, 이미지, PDF, Office가 모두 동작하며, 플러그인은 아무것도 읽거나 변환하지 않습니다.
- **제자리 갱신**: 한 칸에 미리보기 탭은 하나뿐 — 다른 파일을 클릭하면 탭이 쌓이는 대신 내용이 교체됩니다.
- **소개 및 지원**: 트리 탭 스트립의 ♥가 QQ 그룹, 후원 QR 코드, 플러그인 버전, GitHub / Gitee 저장소를 보여줍니다. QR 코드는 브라우저 탭을 열지 않고 DSH 안에서 확대됩니다.
- **인터페이스 언어 따름**: 아랍어 RTL 레이아웃을 포함한 19개 인터페이스 언어의 문구.

## 사용

1. 오른쪽 사이드바를 열고 상단의 **+**를 클릭하면 가이드에 **고정 파일 트리** 카드가 표시됩니다.
2. 그것을 클릭하면 트리 탭이 열리고, 핀이 켜지고, 사이드바가 두 칸으로 나뉩니다.
3. 트리에서 파일을 클릭 → 오른쪽 칸에 DSH 기본 미리보기가 열립니다.
4. 다른 파일을 클릭 → 미리보기가 제자리에서 교체되고 트리는 고정된 채로 남습니다.
5. 탭 제목의 핀으로 고정을 해제하고, 다시 클릭하거나(또는 플러그인 탭을 다시 열면) 복원됩니다. ♥는 소개 및 지원을 엽니다.

## 안전과 개인정보

- 읽기 전용: 플러그인에는 쓰기 기능이 없으며 호스트 파일 권한도 변경하지 않습니다.
- 플러그인은 워크스페이스 파일을 전혀 읽지 않습니다: 주소를 호스트 자체 미리보기에 넘기고, 호스트가 평소의 워크스페이스·권한 검사를 수행합니다.
- 아무것도 수집·업로드하지 않습니다. 핀 상태, 미리보기 칸 기억, 대화상자 상태는 로컬 `localStorage`에만 저장됩니다.

## 호환성

- DSH `>= 0.2.2-rc.5` 필요.
- 호스트의 공개 오른쪽 사이드바 API만 사용하며, 호스트 UI를 대체하거나 다른 플러그인을 방해하지 않습니다.

## 토론 참여

QQ 그룹: **391528810** — 스캔해서 참여하세요.

[![LaravelAdmin QQ 그룹 QR 코드](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

버전 0.4.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). README의 '프로젝트 후원' 섹션에는 작가의 후원 QR 코드가 있습니다. 트리 탭 스트립의 ♥ 버튼은 같은 대화상자를 DSH 안에서 열며, QR 코드는 그곳에서 확대됩니다.
