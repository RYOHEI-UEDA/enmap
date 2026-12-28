---
name: release
description: EnMapをreleaseブランチへのマージでEC2に公開（自動デプロイ）する手順を案内し、結果を確かめる。「公開したい」「デプロイしたい」「releaseに入れたい」「本番を更新したい」と言われたとき、または自動デプロイが失敗したときに使う。mainへのPull Requestにはcreate-prを使う。
---

# EnMapを公開する

`release`にマージすると、GitHub Actionsが`check`のあとに`deploy`を動かし、EC2で`scripts/deploy.sh`を実行する。
AWSとGitHubの画面での操作、マージは本人がする。手順の案内と確認だけをする。

## 1. 公開してよいか確かめる

```bash
git fetch origin
git log --oneline origin/release..origin/main
git diff --stat origin/release...origin/main
```

次のどれかに当てはまれば、案内を止めて理由を伝える。

- 差分がない
- `main`のCIが成功していない
- `docs/tasks.md`の「本番のEC2でもMySQLを使えるようにする」が`[ ]`のまま（公開しても登録・ログインが動かない）
- `prisma/migrations/`に新しいマイグレーションがあるのに、`scripts/deploy.sh`に本番へ反映する処理がない
- `.env.example`に項目が増えたのに、本番の`.env`に足したかを確かめていない（値は聞かない）

## 2. 公開の前に伝えること

- 何が公開されるか
- 更新中の数分は表示が乱れることがあり、組み立てに失敗すると直すまで表示できない可能性がある
- 戻し方：前のコードに戻すPull Requestを`release`に入れる。データベースの変更は、コードを戻しても元に戻らない

## 3. 本人にしてもらうこと

1. EC2を開始し、「実行中」でステータスの検査が「3/3」になるのを待つ
2. GitHubで **`base: release` ← `compare: main`** のPull Requestを作る
   - タイトル：`release: 何を公開するか`
   - 詳細：概要・変更内容・動作確認。`create-pr`と同じ形で、差分から作る
3. `check`が緑になったらマージする。マージの後に出る「Delete branch」は押さない（`main`を消すボタンになるため）

## 4. 結果を確かめる

- Actionsの`release`の実行で、`deploy`が緑か
- `http://今のパブリック IPv4 アドレス`で、変えた所が動くか（EC2を開始し直すとIPアドレスは変わる）
- 使い終わったらEC2を「停止」する。「終了」は削除なので押さない

## 失敗したとき

`deploy`の「EC2を更新する」を開いた画面を貼ってもらい、出ている文から原因を絞る。

| 表示 | 考えられる原因 |
| --- | --- |
| `InvalidInstanceId` | EC2が止まっている、または起動した直後 |
| `is not authorized to perform` | AWSのロールの権限か、ブランチ名が合っていない |
| `状態: Failed` | サーバーでの組み立てか起動の失敗。下に出る記録を読む |
