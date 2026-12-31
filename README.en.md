# Electronic Parts 3D Library

[日本語](README.md)

**[Browse the catalog in English](https://sin1.studio/electronic-parts-3d/en/)** and rotate each part in 3D. Detailed notes for the 252 datasheet parts are in Japanese.

Version 1.18.1 / 2026-12-30 / units: mm

Free 3D models of **514** electronic parts and boards, for designing cases, jigs and mounts.

**Most of these models have not been checked against real parts yet** (so far, a few dimensions of the SG92R servo and of one 3 × AAA battery box). Measure the parts you use, and have someone with experience check your design, before you make a board, case or jig.

![A selection of the 435 parts](画像/ogp.jpg)

## What is included

| Folder | Contents | Files | License |
|---|---|---|---|
| `STEP/` `STL/` `3MF/` | 252 parts drawn from public datasheets, mostly parts sold by Akizuki Denshi (Japan) | STEP, STL, color 3MF | CC BY 4.0 (`mega2560` only: **CC BY-SA 4.0**) |
| [`M5Stack/`](M5Stack/) | 64 products, outer shapes from the official data | STL, color 3MF | MIT |
| [`Adafruit/`](Adafruit/) | 70 boards, converted from the official STEP files | STL, color 3MF | MIT |
| [`Waveshare/`](Waveshare/) | 20 ESP32 boards, converted from the official STEP files | STL, color 3MF | Apache 2.0 |
| [`Espressif/`](Espressif/) | 35 ESP32 modules, converted from the official STEP files | STL, color 3MF | **CC BY-SA 4.0** |
| [`Arduino/`](Arduino/) | 30 boards and modules, converted from the official STEP files | STL, color 3MF | **CC BY-SA 4.0** |
| [`KiCad/`](KiCad/) | 33 common parts (DIP ICs, sockets, terminal blocks, XT60, relays and more), converted from the official KiCad library | STL, color 3MF | **CC BY-SA 4.0** with the KiCad exception |
| [`SO-ARM100/`](SO-ARM100/) | STS3215 serial servo, converted from the SO-ARM100 project | STL, color 3MF | **Apache-2.0** |
| [`LILYGO/`](LILYGO/) | 2 boards, converted from the official STEP files | STL, color 3MF | **MIT** |
| [`sin1s_studio/`](sin1s_studio/) | 7 boards and kits by the author | STL, color 3MF, some STEP | CC BY 4.0 |

The full list with part numbers is in [README.md](README.md). Machine-readable data is in `データ/` (`library.json`, `parts.csv`, `dimensions.csv`, `holes.csv`).

## How to use

- To get everything, click the green "Code" button and choose "Download ZIP". To get one part, open its file and download it.
- STEP and STL have the same shape. Use STEP for CAD, and 3MF if you want colors.
- For the 252 datasheet parts, Z=0 is the board or mounting surface, pins point to −Z, and the front faces −Y.
- The models are the size of the part itself. Add your own clearance when you design a case.
- Each datasheet part has a grade. **A**: the main dimensions come from drawings. **B**: some dimensions were read off a drawing or estimated. **C**: important dimensions are estimated, so measure the part first.

## Use it from an AI assistant
Claude and other AI assistants can look up dimensions, hole positions, files and licenses. In Claude Code, one command installs it (Node.js required):

```
claude mcp add -s user electronic-parts-3d -- npx -y https://sin1.studio/electronic-parts-3d/mcp/electronic-parts-3d-mcp-0.1.1.tgz
```

For other apps, see [`mcp/`](mcp/README.md). If your assistant can read URLs, giving it [llms.txt](https://sin1.studio/electronic-parts-3d/llms.txt) also works.

## Used by

- [Solidra](https://solidra.duckdns.org/), a 3D CAD app: a feature for picking electronic parts and placing them in an assembly (in development). [Example on a breadboard](https://x.com/Solidra3D/status/2137749996422545720) (in Japanese)

## License
The program in `mcp/` is [MIT](mcp/LICENSE). Files in `ai/` are the part data in small pieces and keep the license of each part.

Files outside the folders below are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Commercial use and changes are allowed with credit. If you change a shape, please say so. Example credit:

    Electronic Parts 3D Library / sin1's studio / CC BY 4.0 / https://github.com/sin1n24/electronic-parts-3d

- `M5Stack/`: MIT, Copyright (c) 2021 M5Stack
- `Adafruit/`: MIT, Copyright (c) 2016 Adafruit Industries
- `Waveshare/`: Apache License 2.0, Copyright 2026 Waveshare
- `Espressif/`: CC BY-SA 4.0, Espressif Systems, with its official exception. If you share a changed shape, share it under the same license.
- `Arduino/`: CC BY-SA 4.0, Arduino. If you share a changed shape, share it under the same license.
- `KiCad/`: CC BY-SA 4.0 with the KiCad library exception. You do not need to share or credit your own designs that use these models. If you redistribute the models as a collection, keep the same license.
- `SO-ARM100/`: Apache-2.0, The Robot Studio.
- `LILYGO/`: MIT, Xinyuan-LilyGO.
- `mega2560` (Arduino Mega 2560, in `STEP/` `STL/` `3MF/`): CC BY-SA 4.0. It is based on the official Arduino board files from [arduino/docs-content](https://github.com/arduino/docs-content). If you share a changed shape, share it under the same license.
- `nodemcu` was drawn from the official board drawings, which are MIT ([license text](ライセンス/nodemcu-MIT.txt)).

Files in `catalog/` starting with `m5_`, `ada_`, `ws_`, `esp_`, `ard_`, `kc_`, `lg_` and `sts3215` follow the license of the matching folder.

Please do not sell the part data on its own as a product. Building it into software, including paid versions, or using it in designs, products, articles and videos is welcome. This is a request from the author, not an added license condition.

## Notes

- This is an unofficial project. It is not affiliated with or endorsed by Akizuki Denshi or any manufacturer. Product names are trademarks of their owners.
- The shapes were made with the help of AI (Claude).
- The data is provided "as is", without warranty of any kind. Use it at your own risk.
- Found a mistake? Please open an [issue](https://github.com/sin1n24/electronic-parts-3d/issues) or a pull request. English is fine. Measurements of real parts are very welcome.
