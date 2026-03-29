# Chrome Web Store 申請チェックリスト — Review Reply AI

> 最終更新: 2026-03-29
> 公式ドキュメント: https://developer.chrome.com/docs/webstore/publish

---

## 1. Developer アカウント登録

- [ ] Google アカウントを用意（専用アカウント推奨。登録後のメール変更不可）
- [ ] [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) にアクセス
- [ ] Developer Agreement に同意
- [ ] **$5 USD 一回払い**の登録料を支払い（Google Payments経由）
- [ ] 登録完了後、最大20アイテムまで公開可能

---

## 2. ZIP パッケージの準備

### 2.1 必須ファイル構成
- [ ] `manifest.json` (Manifest V3)
- [ ] `background.js` (service worker)
- [ ] `content.js` + `content.css`
- [ ] `popup.html` + 関連ファイル
- [ ] アイコンファイル群（`icons/` ディレクトリ）

### 2.2 ZIPの作り方
```bash
cd ~/Projects/review-reply-ai/extensions/chrome
zip -r ../review-reply-ai.zip . -x ".*" "store/*" "node_modules/*"
```
- [ ] `.git`, `node_modules`, `store/` 等の不要ファイルを除外
- [ ] ZIPのルートに `manifest.json` が直接ある（サブディレクトリに入っていない）
- [ ] 難読化コード（obfuscation）は含めない（minifyはOK）

---

## 3. アイコン要件

| サイズ | 用途 | 必須 | 形式 |
|--------|------|------|------|
| **128x128 px** | ストアアイコン | ✅ 必須 | PNG |
| 48x48 px | 拡張機能管理画面 | 推奨 | PNG |
| 16x16 px | ツールバー | 推奨 | PNG |

### 128x128 アイコンの注意点
- [ ] 実際のアートワークは **96x96 px**（残り16pxずつは透明パディング）
- [ ] 明るい/暗い背景どちらでも視認できること
- [ ] 縁取り（edge）をつけない（UIが自動で追加する場合がある）
- [ ] ドロップシャドウは最小限
- [ ] 正面向きのデザイン（極端なパースは避ける）

---

## 4. ストアリスティング情報

### 4.1 必須フィールド
- [ ] **タイトル**: 最大75文字（例: "Review Reply AI"）
- [ ] **説明文**: 詳細な説明（最大16,000文字）。機能・使い方を明記
- [ ] **カテゴリ**: "Productivity" が適切
- [ ] **言語**: English（主言語）+ Japanese（追加可能）

### 4.2 スクリーンショット
| 項目 | 仕様 |
|------|------|
| 最小枚数 | **1枚** |
| 最大枚数 | **5枚** |
| 推奨サイズ | **1280x800 px** |
| 代替サイズ | 640x400 px |
| 形式 | PNG or JPEG |

- [ ] 最低1枚のスクリーンショットを用意
- [ ] 推奨: 5枚すべて用意（コンバージョン向上）
- [ ] 実際の拡張機能の使用場面を撮影
- [ ] 撮影候補:
  - Google Business Profileのレビュー画面でボタンが表示されている場面
  - AI返信が生成された場面
  - ポップアップ画面（設定）
  - コピー完了の通知
  - Before/After比較

### 4.3 プロモーション画像
| サイズ | 用途 | 必須 |
|--------|------|------|
| **440x280 px** | Small promo tile | ✅ 必須 |
| 1400x560 px | Marquee（特集枠用） | 任意（フィーチャー希望時は必要） |

- [ ] 440x280 の Small promo tile を作成
- [ ] スクリーンショットの使い回しは避ける（ブランディング画像を作る）
- [ ] Google ブランドガイドラインに違反しない

---

## 5. Permissions の確認と審査への影響

### 現在の manifest.json で使用中の permissions

| Permission | 種類 | 審査リスク | 備考 |
|-----------|------|-----------|------|
| `activeTab` | permission | ✅ 低リスク | ユーザーアクションで発動。推奨される安全なパーミッション |
| `storage` | permission | ✅ 低リスク | 警告なし。設定保存に必要 |
| `clipboardWrite` | permission | ✅ 低リスク | コピー機能に必要。明確な用途 |

### host_permissions の審査影響

| Host Permission | 審査リスク | 備考 |
|----------------|-----------|------|
| `*://business.google.com/*` | ⚠️ 中程度 | 特定サイト限定のため `<all_urls>` より軽い |
| `*://www.google.com/*` | ⚠️ 中〜高 | google.com 全体は範囲が広い。可能なら絞り込み推奨 |
| `https://review-reply.kando1.com/*` | ✅ 低リスク | 自社APIへの接続。問題なし |

### ⚠️ 審査対策アクション
- [ ] **`*://www.google.com/*` の必要性を再検討**
  - Google Maps/Search のレビュー表示ページでのみ使う場合、より具体的なパスに絞れるか確認
  - 例: `*://www.google.com/maps/*` に限定できるなら審査が早くなる可能性
  - ただし Google のURL構造が変わりうるため、トレードオフを評価
- [ ] Privacy practices タブで各パーミッションの正当性を明記
  - `activeTab`: ユーザーがクリックした時のみ現在のタブでレビューを読み取る
  - `storage`: ユーザー設定（言語、トーン）をローカルに保存
  - `clipboardWrite`: 生成された返信をクリップボードにコピー
  - `host_permissions`: Google Business Profile / Google Maps のレビューページでコンテンツスクリプトを実行するため

---

## 6. 審査プロセス

### 審査期間（目安）
- **通常**: 24時間〜3日
- **新規デベロッパー**: 追加で時間がかかる場合あり
- **broad permissions 使用時**: さらに延びる可能性あり（手動レビューが入る）
- **リジェクト後の再申請**: 通常よりも時間がかかる傾向

### よくあるリジェクト理由と対策

| リジェクト理由 | 対策 |
|---------------|------|
| **過剰なパーミッション** | 必要最小限のパーミッションのみ要求。正当性を明記 |
| **Single purpose 違反** | 「AI返信生成」という単一目的を明確に記載 |
| **プライバシーポリシー欠如** | Privacy policy URLを用意して設定 |
| **リモートコード実行** | CDN等からのコード読み込みを避ける。全コードをZIPに含める |
| **説明と機能の不一致** | 説明文が実際の機能と一致していること |
| **機能が確認できない** | レビューチームがテストできるよう、テスト手順を明記 |

---

## 7. Privacy Practices（プライバシー設定）

Developer Dashboard の「Privacy practices」タブで回答が必要な項目:

### 7.1 Single Purpose Description
- [ ] 記入例: "Generate AI-powered reply suggestions for Google Business Profile reviews to help business owners respond to customer feedback quickly and professionally."

### 7.2 Permission Justifications
- [ ] 各パーミッションの使用理由を記入（セクション5参照）

### 7.3 Remote Code 使用の宣言
- [ ] リモートコードを使用していない場合: "No, I am not using remote code" を選択
- [ ] ⚠️ 確認: API呼び出し（fetch）はリモートコードではない。eval() や外部JSの動的読み込みがないか確認

### 7.4 Data Usage 宣言（チェックボックス）

以下のデータ収集について正直に宣言する:

| データ種別 | 収集する？ | Review Reply AIの場合 |
|-----------|-----------|---------------------|
| Personally identifiable information | 該当確認 | ❌ 収集しない |
| Health information | - | ❌ |
| Financial information | - | ❌ |
| Authentication information | - | ❌ |
| Personal communications | - | ❌ |
| Location | - | ❌ |
| Web history | - | ❌ |
| User activity | 該当確認 | ⚠️ レビューテキストの読み取り → 要宣言 |
| Website content | 該当確認 | ⚠️ レビュー内容をAPIに送信 → 要宣言 |

- [ ] **「Website content」にチェック** — レビューテキストを自社API（review-reply.kando1.com）に送信して AI 返信を生成するため
- [ ] **「User activity」も確認** — ユーザーのクリックアクションに基づいてレビューデータを取得するため

### 7.5 Limited Use Policy への準拠を宣言
- [ ] データは宣言した目的（AI返信生成）のみに使用
- [ ] データの販売・広告目的での使用はしない
- [ ] 信用度の判定や融資目的に使用しない
- [ ] 上記すべてのチェックボックスにチェック

### 7.6 Privacy Policy URL
- [ ] プライバシーポリシーページを用意（例: `https://review-reply.kando1.com/privacy`）
- [ ] 記載すべき内容:
  - 収集するデータ: レビューテキスト、ユーザー設定（言語・トーン）
  - データの使用目的: AI返信の生成
  - データの共有先: OpenAI API（返信生成のため）
  - データの保持期間: 処理後は保持しない（リアルタイム処理のみの場合）
  - ユーザーの権利: データ削除要求の方法

---

## 8. 公開前の最終チェック

### ダッシュボード設定
- [ ] **配信設定**: Public（全ユーザー） or Unlisted（リンク知ってる人のみ）
- [ ] **対象地域**: All regions（推奨）
- [ ] **Mature content**: No（該当しない場合）

### テクニカルチェック
- [ ] Manifest V3 であること（V2は受け付けない）
- [ ] `manifest.json` に `version` フィールドがある
- [ ] すべてのアイコンファイルが存在し、正しいサイズ
- [ ] content_scripts の matches パターンが host_permissions と一致
- [ ] service worker（background.js）がエラーなく動作
- [ ] コンソールエラーがない状態で動作確認済み

### コンテンツチェック
- [ ] 説明文に誤解を招く表現がない
- [ ] "Google" の名前を不正に使用していない（ブランドガイドライン遵守）
- [ ] スクリーンショットが実際の機能を正確に表している

---

## 9. 申請手順サマリー

1. [ ] Developer アカウント登録 + $5 支払い
2. [ ] Developer Dashboard で「New Item」をクリック
3. [ ] ZIP ファイルをアップロード
4. [ ] Store listing 情報を入力（タイトル、説明、カテゴリ、アイコン、スクリーンショット、プロモ画像）
5. [ ] Privacy practices を入力（single purpose、permissions justification、data usage、privacy policy URL）
6. [ ] Distribution 設定（公開範囲、対象地域）
7. [ ] 「Submit for Review」をクリック
8. [ ] 審査完了を待つ（通常1〜3日、permissions次第で延長あり）

---

## 10. 準備が必要なアセット一覧

| アセット | サイズ | 状態 |
|---------|--------|------|
| icon-16.png | 16x16 | [ ] 確認 |
| icon-48.png | 48x48 | [ ] 確認 |
| icon-128.png | 128x128 | [ ] 確認 |
| スクリーンショット 1 | 1280x800 | [ ] 作成 |
| スクリーンショット 2 | 1280x800 | [ ] 作成 |
| スクリーンショット 3 | 1280x800 | [ ] 作成 |
| スクリーンショット 4 | 1280x800 | [ ] 作成 |
| スクリーンショット 5 | 1280x800 | [ ] 作成 |
| Small promo tile | 440x280 | [ ] 作成 |
| Marquee promo (任意) | 1400x560 | [ ] 作成 |
| Privacy Policy ページ | URL | [ ] 作成 |
| Store 説明文 (EN) | テキスト | [ ] 作成 |
| Store 説明文 (JA) | テキスト | [ ] 作成 |

---

## 参考リンク

- [Developer 登録](https://developer.chrome.com/docs/webstore/register)
- [画像要件](https://developer.chrome.com/docs/webstore/images)
- [リスティング情報](https://developer.chrome.com/docs/webstore/cws-dashboard-listing)
- [プライバシー設定](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy)
- [審査プロセス](https://developer.chrome.com/docs/webstore/review-process)
- [プログラムポリシー](https://developer.chrome.com/docs/webstore/program-policies/policies)
- [違反トラブルシュート](https://developer.chrome.com/docs/webstore/troubleshooting)
- [Limited Use ポリシー](https://developer.chrome.com/docs/webstore/program-policies/limited-use)
