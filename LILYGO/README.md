# LILYGO 公式データから変換した形 (2種)

LILYGO が製品ごとに公開している [GitHub のリポジトリ](https://github.com/Xinyuan-LilyGO)の3Dデータ (STEP) をもとにしています。
**ライセンスは MIT です。** 再配布する時は、このフォルダの `LICENSE` を一緒に付けてください。

- **変えた所**: STEPを三角形の形に変換し、向きと原点をそろえた。T-Display-S3 は仮の色を見やすい色に変えた。T-Display は、いちばん長い辺が1.7mm未満の小さな部品を同じ大きさの箱に置き換え、0.35mm未満の物は省いた。ほかの形と大きさは変えていない (曲面は細かい平面で近似)
- **原点と向き**: 画面や部品のある面が +Z、いちばん低い所が Z=0、左右と奥行きの中央が原点です
- **STL と 3MF**: 同じ形です。3MF には色が付いています。電子部品も入っているので、ケースの設計では、周りの部品との当たりも見られます
- STEP は公式のデータにあります (表の「公式」から開けます)。CADで面や穴を選びたい時は、そちらを使ってください
- 実物では測っていません。ケースなどを作る前に、使う製品を測ってください
- LILYGO の承認や提携を示すものではありません。会社名と製品名は各社の商標です

> 2 LILYGO boards converted from the official STEP files. Converted to meshes, re-oriented, some colors changed, and tiny components on the T-Display simplified to boxes. MIT License. Not affiliated with LILYGO.

| 製品 | 型番 | 大きさ (mm) | ファイル | 元のデータ |
|---|---|---|---|---|
| T-Display-S3 (画面のある面を上にしています。公式の色が仮の色だったので、見やすい色に変えました) | T-Display-S3 | 26.3 × 62.0 × 9.9 | [STL](STL/lg_t_display_s3.stl)・[色付き3MF](3MF/lg_t_display_s3.3mf) | [公式](https://github.com/Xinyuan-LilyGO/T-Display-S3/blob/39f2468b4c49f47cde5cfdf060696c8564103a01/dimensions/t-display-s3-full.stp) |
| T-Display (ESP32) (画面のある面を上にしています。小さな部品は同じ大きさの箱に置き換えています) | T-Display | 25.5 × 52.8 × 11.9 | [STL](STL/lg_t_display.stl)・[色付き3MF](3MF/lg_t_display.3mf) | [公式](https://github.com/Xinyuan-LilyGO/TTGO-T-Display/blob/6f89cddcde7152b84f7afc1831b6a1dee1fc3206/3d_file/T-Display.step) |
