# Product Hunt Launch Checklist — Review Reply AI

**Launch Date:** 2026-03-25 (Tue)
**PH Account:** ✅ Created
**Last Updated:** 2026-03-19

---

## Pre-Launch Tasks

### 1. Demo GIF — ✅ Checked
- **File:** `public/screenshots/demo.gif`
- **Size:** 314 KB (307 KB) — PH recommends <3MB ✅
- **Dimensions:** 738×700px — PH recommends 1270×760 ⚠️ 横幅が小さい
- **Frames:** 80フレーム
- **Format:** GIF89a ✅
- **Action Required:**
  - [ ] 横幅1270pxにリサイズ or 背景付きで中央配置して1270×760にする（推奨）
  - [ ] demo.mp4も同様にサイズ確認（PHはGIFよりMP4を推奨）

### 2. Logo (240×240) — ✅ Created
- **Source:** `public/claw-avatar.png` (1024×1024, RGBA)
- **Generated:** `public/logo-240x240.png` (240×240, RGBA, 10KB)
- **App Icon SVG:** `app/icon.svg` (128×128, "AR" letters, dark bg + coral accent)
- **Action Required:**
  - [x] 240×240 PNG作成済み
  - [ ] claw-avatar.pngがReview Reply AIのロゴとして適切か目視確認
  - [ ] 必要ならReview Reply AI専用ロゴを作成（現在のはclaw avatar）

### 3. PH Coming Soon Teaser — ✅ Drafted (below)
### 4. SNS告知テンプレ — ✅ Drafted (below)

---

## Coming Soon Page Teaser Text

### Tagline (60 chars max)
> AI-powered review replies for local businesses in 30 seconds

### Short Description
> Paste any Google review — get 3 professional reply options instantly.
> Works for dentists, restaurants, hotels, salons & more.
> Turn your worst reviews into trust-building moments.
>
> 🚀 Launching March 25th — follow to get notified!

### Maker's Note (for Coming Soon page)
> Hi! I'm Hikaru, solo dev at kando1.
>
> I built Review Reply AI after watching a dentist friend spend 30+ minutes agonizing over how to reply to a single ★2 review. That's insane.
>
> This tool generates 3 professional reply options in under 30 seconds. Paste the review, pick your tone, done. Works for 10+ industries in English and Japanese.
>
> Free for 5 replies/month. $19/mo for unlimited.
>
> Follow us to get notified on launch day! 🦷⭐

---

## SNS Launch Day Templates

### @hikaru_ai_ (English — Twitter/X)

**Post 1: Main Announcement**
```
Review Reply AI is LIVE on Product Hunt 🚀

Paste any Google review → get 3 professional replies in 30 seconds.

Built for dentists, restaurants, hotels, salons — any local business drowning in reviews.

★2 review? No problem. AI writes the perfect response.

Free tier included. $19/mo unlimited.

🔗 [PH link]
🔗 https://review-reply.kando1.com

#ProductHunt #buildinpublic #AI #SaaS
```

**Post 2: Thread — Demo**
```
Here's how it works:

Bad review: "Waited 40 min, food was cold, server was rude" ★1

→ Paste it in
→ Pick "Restaurant" + "Professional" tone
→ 3 reply options in <30 seconds

Copy. Paste. Done. Your worst review becomes your best impression.

[attach demo.gif]
```

**Post 3: Thread — Ask**
```
Would love your support on Product Hunt today 🙏

An upvote takes 5 seconds and means a lot for a solo dev.

→ [PH link]
```

---

### @kando1_ (日本語 — Twitter/X)

**投稿1: メイン告知**
```
口コミ返信AI「Review Reply AI」Product Huntでローンチした 🚀

Googleの口コミを貼り付け → 30秒で3パターンの返信案を生成。

歯科・飲食・ホテル・美容室、どの業種でもOK。
★2の低評価レビューも、プロフェッショナルな返信が一瞬で完成。

月5回無料、$19/moで無制限。

🔗 [PH link]

#buildinpublic #SaaS #AI
```

**投稿2: スレッド — デモ**
```
例:
「予約したのに30分待たされた。説明もなし。」★2

→ 業種「歯科」、トーン「丁寧」で生成

→ 「ご来院時にお待たせしてしまい、大変申し訳ございませんでした。待ち時間の改善に向け、予約管理体制を見直してまいります。」

30秒。コピペするだけ。

[demo.gif添付]
```

**投稿3: スレッド — お願い**
```
Product Huntでのupvote、めちゃくちゃ助かります 🙏

ソロ開発なので一票の重みがすごい。

→ [PH link]
```

---

## Remaining TODO (Priority Order)

| # | Task | Priority | Status |
|---|------|----------|--------|
| 1 | Demo GIFを1270×760にリサイズ（背景付き） | 🔴 High | TODO |
| 2 | claw-avatar.pngがRRAI用ロゴか確認、必要なら専用ロゴ作成 | 🔴 High | TODO |
| 3 | PH Coming Soonページを実際に作成・公開 | 🔴 High | TODO |
| 4 | launch-content-drafts.md作成（タグライン・説明文・Maker Comment正式版） | 🟡 Med | TODO |
| 5 | PHギャラリー画像5枚を選定・リサイズ（1270×760推奨） | 🟡 Med | TODO |
| 6 | First Comment（ローンチ初コメント）を下書き | 🟡 Med | TODO |
| 7 | demo.mp4のサイズ・品質チェック | 🟡 Med | TODO |
| 8 | SNS投稿にPHリンクを埋め込んで最終確認 | 🟢 Low | Launch Day |
| 9 | 投稿タイミング決定（PH: 12:01 AM PST = 17:01 JST） | 🟢 Low | TODO |
| 10 | ローンチ当日のupvote依頼先リスト（友人・コミュニティ） | 🟢 Low | TODO |

---

## PH Gallery Image Candidates
From `public/screenshots/`:
1. `ph-hero.jpg` — ヒーロー画像
2. `ph-full-demo.jpg` — フルデモ
3. `ph-generator.jpg` — ジェネレーター画面
4. `demo-input.jpg` + `demo-result.jpg` — Before/After
5. `demo.gif` or `demo.mp4` — アニメーションデモ
6. `homepage-full.jpg` — ホームページ全体

**Note:** すべて1270×760に統一リサイズが必要
