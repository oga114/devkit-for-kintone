# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TypeScript-based Kintone customization development environment using Vite. Manages multiple Kintone apps in a single project with hot-reload, sync functionality, and schema management.

## Common Commands

```bash
# Development with hot-reload (auto build & upload on file change)
npm run dev                      # All apps
npm run dev -- my-app            # Specific app
npm run dev -- app1,app2         # Multiple apps

# Production build (minified with Terser)
npm run build                    # All apps
npm run build -- my-app          # Specific app

# Upload to Kintone
npm run upload -- my-app

# Sync existing Kintone files to local
npm run sync -- my-app

# Schema management
npm run schema -- my-app                    # Fetch schema (dev env)
KINTONE_ENV=prod npm run schema -- my-app   # Fetch schema (prod env)
npm run schema:diff                         # Compare dev vs prod
npm run schema:deploy                       # Deploy schema (dry-run)
npm run schema:deploy -- --execute          # Deploy schema (execute)
npm run schema:deploy -- --from prod --to dev  # Reverse direction

# App management (interactive)
npm run create                   # Create new app
npm run remove                   # Remove app

# Plugin development
npm run create:plugin            # Create new plugin (interactive)
npm run dev:plugin -- my-plugin  # Plugin dev mode (build + upload watch)
npm run build:plugin -- my-plugin # Build plugin
npm run pack:plugin -- my-plugin  # Package plugin to ZIP
npm run upload:plugin -- my-plugin # Upload plugin

# Record backup/restore (with file attachments)
npm run backup -- my-app         # Backup records (with files)
npm run backup -- my-app --no-files  # Backup records (without files)
npm run backup:restore -- my-app # Restore from latest backup

# WSL environment setup
npm run setup:wsl                # Install Chrome dependencies for WSL

# Type checking
npm run typecheck
```

## Architecture

### Directory Structure

- `src/apps/<app-name>/` - App source code (index.ts + style.css per app)
- `src/types/kintone.d.ts` - Kintone API type definitions
- `scripts/` - Build and management scripts (TypeScript, run via tsx)
- `dist/<app-name>/` - Build output (git-ignored)
- `.kintone/<app-name>/` - Synced existing files and schema (committed to git; `backups/` is git-ignored)

### Configuration Files

- `kintone.config.ts` - App registry (maps app names to IDs from .env)
- `vite.config.ts` - Auto-discovers apps in src/apps/ as entry points
- `.env` - Environment variables (KINTONE_BASE_URL, app IDs, credentials)

### Build Flow

1. Vite scans `src/apps/` and creates entry points per app
2. Each app builds to `dist/<app>/<app>.js` and `dist/<app>/<app>.css`
3. Upload preserves existing Kintone files via `.kintone/<app>/manifest.json`

### Key Patterns

- **App auto-discovery**: vite.config.ts dynamically finds all apps in src/apps/
- **File persistence**: `npm run sync` saves existing Kintone files; subsequent uploads preserve them
- **Multi-environment**: KINTONE_ENV variable tags schema files (dev/prod)
- **WSL compatibility**: File watcher uses polling mode for WSL environments

## kintone開発リファレンス

- **公式ドキュメント**: https://cybozu.dev/ja/
- 実装や仕様の調査時は必ず公式リファレンスを参照すること（推測で実装しない）

## kintone開発ルール

### フィールドコードの命名規則

フィールドコードは英語 snake_case で命名する。ラベル（表示名）は日本語。ユーザーが明示的にコードを指定した場合はそれに従う。

- 業務固有の用語はローマ字: `bumon_code`, `tokuisaki_name`, `souko_code`
- 一般的な項目は英語: `zip_code`, `tel`, `fax`, `email`, `memo`
- 区分 `_kbn`, フラグ `_flag`, 日付 `_date`, 金額 `_amount`, 名称 `_name`

### 組み込みAPI優先

JSカスタマイズを実装する際、自前でロジックを書く前にkintone JS APIの組み込み関数で実現できないか必ず https://cybozu.dev/ja/ で調べること。組み込みで対応可能なものは組み込みを使う。

## kintone設計ルール

### サブテーブルの利用注意

サブテーブル（テーブル型フィールド）は、別アプリ＋ルックアップ/関連レコードで代替可能な場合はそちらを優先する。

- CLIからサブテーブルのフィールド修正が不可（削除→再作成が必要、データ消失）
- やむを得ず使用する場合はフィールド設計を完全に確定してから作成
- 修正時は必ず `npm run backup` でバックアップ後に実施

## Adding a New App

1. Run `npm run create` (interactive)
2. Or manually:
   - Create `src/apps/<app-name>/index.ts` and `style.css`
   - Add `<APP_NAME>_ID=xxx` to `.env`
   - Add entry to `kintone.config.ts` apps object

## App Source Template

```typescript
// src/apps/my-app/index.ts
import './style.css';

(() => {
  'use strict';

  kintone.events.on('app.record.index.show', (event) => {
    // Record list view
    return event;
  });
})();
```

## Claude Code Skills

Available in `.claude/skills/`:
- `kintone-schema` - Fetch app schema (project scripts + REST API)
- `kintone-diff` - Compare environment schemas
- `kintone-fields` - Display field list from schema
- `kintone-deploy` - Deploy customizations (JS/CSS) and schemas
- `kintone-docs` - Generate app design documents
- `kintone-e2e` - E2E testing with Playwright MCP
- `kintone-mock` - Generate mock data for testing
- `kintone-query` - Build kintone query strings from natural language
- `kintone-record` - CRUD operations via REST API
- `kintone-provision` - Provision spaces/apps from Markdown design docs
