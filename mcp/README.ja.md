# 電子部品 3Dライブラリ: MCPサーバー

[English](README.md)

AIと一緒にケースや機構を設計する時に、AIが電子部品の寸法と3Dデータを調べられるようにします。

データは [電子部品 3Dライブラリ](https://github.com/sin1n24/electronic-parts-3d) の514種です。Raspberry Pi、Arduino、M5Stack、サーボ、コネクタ、スイッチ、電池ボックスなどがあります。

たとえば、こう聞けます。

- 「SG92Rの取付穴の間隔は?」
- 「50mm以下のESP32ボードを3つ探して」
- 「Arduino MegaのSTEPと、ライセンスを教えて」

## 入れ方

[Node.js](https://nodejs.org/) 20以上が必要です。ほかのパッケージやアカウントは要りません。

Claude Code:

```
claude mcp add -s user electronic-parts-3d -- npx -y https://sin1.studio/electronic-parts-3d/mcp/electronic-parts-3d-mcp-0.1.1.tgz
```

`-s user` を付けると、どのフォルダでも使えます。付けないと、今いるフォルダだけに入ります。

Claude Desktopなど、JSONの設定ファイルを使うアプリ。Claude Desktopでは、設定 > 開発者 > 構成を編集 で `claude_desktop_config.json` を開いて次を足し、アプリを再起動します:

```json
{
  "mcpServers": {
    "electronic-parts-3d": {
      "command": "npx",
      "args": ["-y", "https://sin1.studio/electronic-parts-3d/mcp/electronic-parts-3d-mcp-0.1.1.tgz"]
    }
  }
}
```

Windowsで `npx` を起動できない時は、`"command": "cmd"` にして、`args` の先頭に `"/c", "npx"` を足してください。

## できること

| 道具 | 返す内容 |
|---|---|
| `search_parts` | 名前、型番、秋月コード、分類、大きさで部品を探す |
| `get_part` | 寸法、配線の並び、推定した値、注意点、寸法の確かさ |
| `get_holes` | 取付穴とピンの径と位置 |
| `get_files` | STEP・STL・3MFのリンク、ライセンス、クレジット |

どれも読むだけです。公開中の部品データを取りに行く以外に、情報は送りません。

## 注意

- 非公式のデータで、ほとんどの部品は実物を測っていません。大事な寸法は実物で確かめてください。
- 穴の位置があるのは514種のうち188種です。無い部品は、推測せずに「無い」と答えます。
- プリント基板のフットプリントや自動配線には向きません。

## ライセンス

プログラムは [MIT](LICENSE) です。3Dデータは別で、部品ごとにライセンス (CC BY 4.0、CC BY-SA 4.0、MIT、Apache-2.0) が違います。`get_files` で分かります。

## 開発

`npm test` で公開中のデータに対してテストします。`EP3D_DATA` に別のURLか手元の `ai` フォルダを入れると、そちらを使います。
