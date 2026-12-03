# Icon Forge

브라우저에서 파일 아이콘을 만들고 **SVG · PNG · ICO · ICNS** 로 저장하는 웹 도구입니다.
서버가 없고 모든 처리가 클라이언트에서 일어나므로 **GitHub Pages** 에 그대로 올려 쓸 수 있습니다.

> 템플릿을 고르고 → 모양·글리프·색·텍스트를 다듬고 → ZIP 한 번으로 Windows/macOS/웹용 아이콘을 받으세요.

---

## 주요 기능

- **템플릿 29종** — PDF, DOC, XLS, PPT, ZIP, PSD, FIG, MP4, MP3, EXE, APK, FONT, SVG, SQL, FOLDER 등
- **모양 9종** — 문서(접힌 모서리), 세로 사각, 폴더, 둥근 사각, 스쿼클(iOS), 원, 육각형, 방패, 태그
  - **모양 크기** 50~100% 로 조절해 여백 없이 캔버스를 꽉 채울 수 있습니다.
  - 모양 자체에도 **아웃라인**(두께·색)을 넣을 수 있습니다.
- **글리프 346종** — [lucide](https://lucide.dev) 127종(선) + [Phosphor](https://phosphoricons.com) 219종(면) 내장
  - **전체 / 기본 / Phosphor** 필터와 검색을 지원합니다.
  - **크기 · 선 두께 · 가로/세로 위치**를 글리프 탭에서 바로 조절합니다. (Phosphor는 면 아이콘이라 선 두께 대신 크기·위치로 조정)
- **이미지 가져오기** — PNG · JPG · SVG · WebP · GIF 를 도형 안쪽에 배치 (자동 다운스케일·압축)
  - 크기와 위치를 조절할 수 있고, 도형 밖으로 나가는 부분은 자동으로 잘립니다.
- **텍스트 레이어** — 여러 개 추가/복제, 드래그 이동, 회전, 자간·줄간격, 자동 맞춤, 알약 배경, 아웃라인(두께·색)
  - 레이어별 **초기화** 버튼으로 스타일을 기본값으로 되돌릴 수 있습니다.
  - 한글·영문 모두 지원하며, 내보낼 때 **Canvas로 직접 그려** 폰트가 정확히 반영됩니다.
- **스타일** — 단색/그라디언트, 각도, 노이즈 질감, 그림자, 모서리 둥글기
  - 모든 슬라이더는 **더블클릭하면 기본값으로** 돌아갑니다.
- **내보내기**
  - SVG (원본 벡터)
  - PNG 16 · 24 · 32 · 48 · 64 · 128 · 256 · 512 · 1024 (투명 배경)
  - ICO (Windows, 16–256 다중 크기)
  - ICNS (macOS, 16–1024)
  - ZIP (위 전부 + 디자인 JSON + 사용 설명)
- **자동 저장** — 작업 중인 디자인은 `localStorage` 에 보관됩니다.
- **100% 로컬** — 이미지·텍스트가 서버로 전송되지 않습니다.

## 기술 스택과 선택 이유

| 레이어 | 선택 | 이유 |
| --- | --- | --- |
| 언어 | **TypeScript** | 아이콘 스펙(JSON) 구조를 타입으로 고정해 유지보수와 리팩터링이 안전 |
| UI | **React 19** | 레이어·슬라이더 상태 관리가 단순하고 생태계가 큼 |
| 빌드 | **Vite** | 정적 산출물 + `base: './'` 만으로 GitHub Pages 하위 경로 대응 |
| 렌더링 | **SVG 문자열 렌더러** | DOM 없이 순수 함수로 생성 → 테스트·미리보기·내보내기가 동일한 결과 |
| 래스터화 | **Canvas 2D** | SVG → PNG, 텍스트는 Canvas 로 다시 그려 폰트 정확성 확보 |
| 컨테이너 | **직접 구현** | ICO/ICNS 는 PNG 묶음 포맷이라 40~60줄이면 충분 (브라우저에서 `sharp` 불가) |
| ZIP | **fflate** | 2KB 수준의 가벼운 압축 라이브러리 |

### 왜 "자유 벡터 에디터"가 아닌가

파일 아이콘에 필요한 것은 대부분 **도형 + 글리프 + 텍스트 + 색**의 조합입니다.
Konva/Fabric 기반 자유 배치 에디터는 유지보수 비용이 크게 늘어나므로,
먼저 "템플릿 조합형"으로 완성하고 필요할 때 확장하는 구조를 택했습니다.

## 시작하기

```bash
npm install
npm run dev        # http://localhost:5173
```

| 명령 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm run build` | 타입 검사 + 정적 빌드 (`dist/`) |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm test` | Vitest 단위 테스트 (ICO/ICNS/도형/렌더러) |
| `npm run glyphs` | `lucide-static` 에서 글리프 목록 재생성 |

요구 사항: Node 20 이상.

## GitHub Pages 배포

### 1) 저장소 만들기

```bash
git init
git add .
git commit -m "feat: icon forge"
git branch -M main
git remote add origin https://github.com/<USER>/icon-forge.git
git push -u origin main
```

### 2) Pages 활성화

GitHub 저장소 → **Settings → Pages → Build and deployment → Source: GitHub Actions** 를 선택합니다.
이후 `main` 에 푸시할 때마다 `.github/workflows/deploy.yml` 이 테스트 → 빌드 → 배포를 수행합니다.

`vite.config.ts` 의 `base: './'` 덕분에 `https://<USER>.github.io/icon-forge/` 같은 하위 경로에서도
별도 설정 없이 동작합니다.

### 3) 저장소 링크 연결

헤더의 GitHub 버튼은 다음 값으로 결정됩니다.

```bash
# .env.local
VITE_REPO_URL=https://github.com/<USER>/icon-forge
```

또는 `src/App.tsx` 의 `REPO_URL` 기본값을 바꿔도 됩니다.

> Actions 를 쓰지 않는다면 `npm run build` 후 `dist/` 를 `gh-pages` 브랜치에 올리는 방식도 가능합니다.

## 프로젝트 구조

```
src/
├─ core/                 # UI와 무관한 순수 로직
│  ├─ types.ts           # IconSpec / TextLayer 데이터 모델
│  ├─ shapes.ts          # 8가지 도형 path 생성기
│  ├─ text.ts            # 폰트 스택, 텍스트 측정·레이아웃
│  ├─ render.ts          # IconSpec → SVG 문자열
│  ├─ glyphs.generated.ts# lucide 글리프 (자동 생성)
│  ├─ presets.ts         # 기본값·템플릿·팔레트
│  ├─ export.ts          # SVG→PNG, ICO/ICNS/ZIP 내보내기
│  └─ binary.ts          # ICO / ICNS 바이너리 인코더
├─ components/
│  ├─ Preview.tsx        # 미리보기 + 크기별 스트립 + 텍스트 드래그
│  ├─ ExportPanel.tsx    # 저장 UI
│  ├─ ui.tsx             # 슬라이더·색상·토글 등 공용 컨트롤
│  └─ panels/            # 프리셋/모양/글리프/색상/텍스트/스타일
└─ App.tsx               # 상태·레이아웃
```

### 커스터마이징

- **템플릿 추가** — `src/core/presets.ts` 의 `PRESETS` 에 `makePreset({...})` 한 줄 추가
- **글리프 추가** — `scripts/build-glyphs.mjs` 의 `KEYS` 배열에 lucide 이름 추가 후 `npm run glyphs`
- **도형 추가** — `src/core/types.ts` 의 `ShapeKey`, `src/core/shapes.ts` 의 `buildShape`, `SHAPE_LABEL` 수정

## 동작 원리

```
IconSpec(JSON)
   └─ renderSvg() ──► SVG 문자열 ──► 미리보기 / .svg 저장
                          │
                          ├─ (텍스트 제외) ──► <img> ──► Canvas
                          └─ 텍스트는 Canvas fillText 로 다시 그림
                                            │
                                            ├─ PNG (크기별)
                                            ├─ ICO  (PNG 7장 묶음)
                                            └─ ICNS (PNG 6장 묶음)
```

텍스트를 SVG `<text>` 로만 내보내면 다른 환경에서 폰트가 없을 때 깨집니다.
그래서 PNG 계열은 **텍스트를 뺀 SVG를 래스터화한 뒤 Canvas로 글자를 그리는** 방식을 사용합니다.
(추가로 `<text>` 를 `<path>` 로 변환하는 기능은 로드맵에 있습니다.)

## 알려진 제약

- **SVG 파일의 텍스트**는 시스템 폰트 이름으로 저장되므로, 다른 OS에서 열면 글꼴이 달라질 수 있습니다.
- **그라디언트가 들어간 1024px PNG**는 Chromium의 그라디언트 디더링 때문에 파일이 커질 수 있습니다.
  (질감(노이즈)을 켜면 더 커집니다. 웹 아이콘은 128~256px 사용을 권장합니다.)
- 구형 브라우저(2022년 이전)에서는 `structuredClone`, `crypto.randomUUID` 등이 없어 동작하지 않을 수 있습니다.

## 로드맵

- [ ] 디자인 JSON **불러오기** UI
- [ ] SVG 텍스트 → path 변환 (폰트 독립적 SVG)
- [ ] 레이어 순서 변경
- [ ] 즐겨찾기·최근 사용 템플릿
- [ ] PWA 오프라인 캐시
- [ ] PNG 팔레트 양자화(용량 최적화)

## 크레딧

- 글리프 기하: [lucide](https://lucide.dev) — ISC License, [Phosphor Icons](https://phosphoricons.com) — MIT License
  - 전체 라이선스 전문은 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) 참고
- 폰트: 사용자 시스템 폰트 (별도 번들 없음)

## 라이선스

MIT
