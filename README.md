# VC Mobile Insights 2026

**스마트폰·모바일 관점에서 다시 읽는 최상위 VC 투자 에세이**

a16z Big Ideas 2026, Sequoia "This Is AGI", General Catalyst HATCo, Bessemer State of AI, Lightspeed Consumer Building Blocks 등 2024–2026년 발표된 15편의 벤처캐피털 투자 에세이를 **AI · Healthcare · Consumer · Fintech** 섹터의 모바일 관점에서 재해석한 투자자용 리서치 대시보드입니다. 섹터 우선순위는 **AI → Healthcare → Consumer → Fintech** 순으로 적용됩니다.

## 🔗 Live

GitHub Pages에서 확인: **https://layland.github.io/vc-mobile-insights-2026/**

## 기능

- **15개 인사이트 카드**: 각 에세이의 핵심 논지, 모바일 관점 인사이트, 핵심 포인트, 투자 기회, 리스크를 구조화
- **섹터 필터**: AI ✨ / Healthcare 🩺 / Consumer 📱 / Fintech 💳 토글 (우선순위 AI → Healthcare → Consumer → Fintech)
- **실시간 검색**: 키워드, VC 펌, 저자, 태그, 본문 전체 대상 즉시 필터링
- **최신 업데이트 배지**: 발행일 기준 90일 이내 아티클에 `NEW` 표시
- **상세 모달**: 각 카드 클릭 시 전체 인사이트 + 원문 링크 이동
- **반응형**: 데스크톱·태블릿·모바일 최적화

## 커버된 VC 펌

Andreessen Horowitz (a16z) · Sequoia Capital · General Catalyst · Bessemer Venture Partners · Lightspeed Venture Partners · NEA · Khosla Ventures · Union Square Ventures (USV)

## 기술 스택

- 순수 HTML / CSS / Vanilla JavaScript (프레임워크 0개)
- 데이터: 단일 `insights.json` 파일, 클라이언트에서 fetch
- 폰트: IBM Plex Sans KR · Inter · JetBrains Mono (Google Fonts)
- 배포: GitHub Pages (정적 호스팅)

## 구조

```
.
├── index.html        # 페이지 마크업
├── styles.css        # 디자인 시스템
├── app.js            # 필터·검색·정렬·모달 로직
├── insights.json     # 인사이트 데이터 (15개)
├── favicon.svg       # 파비콘
└── README.md
```

## 데이터 스키마 (`insights.json`)

```json
{
  "id": "string",
  "title": "string",
  "vc_firm": "string",
  "author": "string",
  "published_date": "YYYY-MM-DD",
  "url": "string",
  "sectors": ["AI" | "Healthcare" | "Consumer" | "Fintech" | "Other"],
  "summary_ko": "string",
  "mobile_insight_ko": "string",
  "key_points_ko": ["string"],
  "opportunities_ko": ["string"],
  "risks_ko": ["string"],
  "tags": ["string"]
}
```

## 로컬 실행

정적 서버로 서빙하면 됩니다 (브라우저 `file://` 경로는 fetch 제한).

```bash
python3 -m http.server 8080
# → http://localhost:8080
```

## 면책

본 콘텐츠는 정보 제공 목적이며 투자 자문이 아닙니다. 모든 인사이트는 원문 출처 링크를 포함하며, 인용과 해석의 책임은 원문 저자에게 있습니다.

---

Built with Perplexity Computer · 2026
