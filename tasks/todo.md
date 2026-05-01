# tasks/todo.md — 実装チェックリスト

---

## Phase 1: 要件定義

- [x] プロジェクト開始・CLAUDE.md構成ファイル作成
- [x] 要件定義ドキュメント作成（tasks/requirements.md）
- [x] ユーザーとの要件確認・合意

## Phase 2: UX設計

- [x] アプリ形式の決定（React Native / Expo）
- [x] UI原則の策定（シニア・パニック状態向け）
- [x] 画面遷移設計（2画面制: 選択画面 → 結果＋アクション画面）
- [ ] デザインシステム決定

## Phase 3: 技術設計

- [x] 技術スタック確定（React Native / Expo）
- [x] 外部API連携設計（GPS/郵便番号/駅/ランドマーク）
- [x] アーキテクチャ設計（src/screens・hooks・types）

## Phase 4: 実装

- [x] 環境構築（Expo雛形作成・ライブラリインストール）
- [x] 画面1: SelectScreen（選択画面）
- [x] 画面2: ResultScreen（結果＋アクション画面）
- [x] GPS・逆ジオコーディング・駅検索フック（useLocation.ts）
- [ ] Google Places APIキーの設定（ランドマーク取得）
- [ ] 実機でのExpo Goテスト
- [ ] 緊急連絡先登録画面の実装
- [ ] リリース準備
