# 「PDFどうにかしろ」デスクトップ版の配布

## 自動作成

GitHubの `main` または `master` に変更が届くと、Actionsの **Desktop installers** が動きます。それ以外のブランチでは、Actions → Desktop installers → Run workflowから対象ブランチを選んで実行してください。

完成ファイルは **Releasesの下書き** に集まります。公開は自動ではありません。Windows・Macの両方で試してから、下書きのEdit → Publish releaseを押してください。失敗した場合はActionsの赤い実行を開き、失敗した手順の内容を確認します。

生成対象はWindows 64bitのsetup.exe、Mac Apple Silicon用dmg、Mac Intel用dmgです。リリース名は実行番号で区別し、アプリ内部の初期バージョンは0.1.0です。正式更新時は `src-tauri/tauri.conf.json` と `src-tauri/Cargo.toml` のバージョンを揃えて増やします。

## 公開前の確認

- インストール後、ネット接続を切った状態で新規起動する。
- 日本語を含むPDFを開き、表示・文字の追加・ページ操作・複数PDFの貼り付けを試す。
- 元ファイルの控えを残して、上書き保存と名前を付けて保存を試す。保存後のPDFを別の閲覧アプリでも確認する。
- 日本語・英語の文字認識と、ページ別ZIP保存を試す。
- WindowsではWebView2のオフラインインストーラーを同梱するため、ファイルサイズは軽量版より大きくなります。

## DM・メールで配布

公開したReleaseのURLを送ってください。リポジトリが非公開の場合、そのリンクはアクセス権のある人だけが利用できます。誰でも受け取れるようにするには、インストーラーだけを公開の配布先に置くなど、公開範囲を自分で決めてください。ソース全体を公開する必要はありません。

例：
> PDF編集アプリ「PDFどうにかしろ」です。パソコンで以下のリンクを開き、Windowsならsetup.exe、Macならお使いの機種に合うdmgを選んでください。インストール後はネットにつながなくても使えます。
> 【ここに公開済みReleaseのURLを貼る】

## 署名と初回起動

この構成はWindowsの正式署名とAppleの公証を設定していません。Macはアドホック署名のみです。OSによって警告や起動制限が出る可能性があり、「誰でも警告なしで使える」状態は保証しません。一般配布にはWindowsのコード署名、MacのDeveloper ID署名・公証の準備が別途必要です。安全機能を無効化する案内はしないでください。

公式資料： [GitHub Actions](https://v2.tauri.app/distribute/pipelines/github/)、[Windowsインストーラー](https://v2.tauri.app/distribute/windows-installer/)、[macOS署名](https://v2.tauri.app/distribute/sign/macos/)。GitHub Actionsの利用量や料金はアカウントの設定で確認してください。

## 手元での開発

Node 22、Bun、Rust、Tauriの各OS用開発ツールが必要です。`bun install` 後に `bun run desktop:dev`、配布用は `bun run desktop:build`。ウェブ版は従来の `bun run dev` / `bun run build` を使います。

静的画面・PDF.jsの補助データ・日本語/英語OCR・ぺでぃふ君をインストーラーに含めます。OCRデータ取得の通信は組み立て時だけです。PDFは端末内で処理し、ファイル操作は保存画面で利用者が選んだファイルに限定します。