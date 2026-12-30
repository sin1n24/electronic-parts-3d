# SO-ARM100 の公開データから変換した形 (1種)

ロボットアーム [SO-ARM100](https://github.com/TheRobotStudio/SO-ARM100) (The Robot Studio) が公開している、シリアルサーボ STS3215 (Feetech 製) の STEP をもとにしています。Feetech の公式データではありません。
**ライセンスは Apache License 2.0 です。** 再配布する時は、このフォルダの `LICENSE` を一緒に付け、変えた所を書いてください。

- **変えた所**: STEPを三角形の形に変換し、原点をそろえ、色を付けた。形と大きさは変えていない (曲面は細かい平面で近似)
- **原点と向き**: 円板とねじのある面が +Z、いちばん低い所 (線の出口の先) が Z=0、左右と奥行きの中央が原点です
- 実物では測っていません。作る前に、手元のサーボを測ってください
- The Robot Studio や Feetech の承認や提携を示すものではありません。会社名と製品名は各社の商標です
- 元にした版: コミット `141aea7bcac2744d92998e30268c413202a56f96` (2026-12-30 に取得)

> The Feetech STS3215 serial servo, converted from the STEP file in [TheRobotStudio/SO-ARM100](https://github.com/TheRobotStudio/SO-ARM100). Converted to a mesh with a new origin and colors; the geometry is otherwise unchanged. Apache License 2.0. Not affiliated with The Robot Studio or Feetech.

| 製品 | 型番 | 大きさ (mm) | ファイル | 元のデータ |
|---|---|---|---|---|
| シリアルサーボ STS3215 (元のデータが1色だけなので、ケース・円板・ねじ・線の出口を色分けしました。色は実物と違うことがあります。裏側の6本の円柱 (3本×2組) が、ケーブルのつながる所です。ケーブルは入っていません) | STS3215 | 45.4 × 24.8 × 39.6 | [STL](STL/sts3215.stl)・[色付き3MF](3MF/sts3215.3mf) | [公開元](https://github.com/TheRobotStudio/SO-ARM100/blob/141aea7bcac2744d92998e30268c413202a56f96/STEP/SO100/STS3215_03a.step) |
