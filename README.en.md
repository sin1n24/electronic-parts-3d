# Electronic Parts 3D Library

[日本語](README.md)

**[Browse the catalog in English](https://sin1.studio/electronic-parts-3d/en/)** and rotate each part in 3D. Detailed notes for the 239 datasheet parts are in Japanese.

Version 1.16.0 / 2026-12-30 / units: mm

Free 3D models of **465** electronic parts and boards, for designing cases, jigs and mounts.

**These models have not been checked against real parts yet.** Measure the parts you use, and have someone with experience check your design, before you make a board, case or jig.

![A selection of the 435 parts](画像/ogp.jpg)

## What is included

| Folder | Contents | Files | License |
|---|---|---|---|
| `STEP/` `STL/` `3MF/` | 239 parts drawn from public datasheets, mostly parts sold by Akizuki Denshi (Japan) | STEP, STL, color 3MF | CC BY 4.0 |
| [`M5Stack/`](M5Stack/) | 64 products, outer shapes from the official data | STL, color 3MF | MIT |
| [`Adafruit/`](Adafruit/) | 70 boards, converted from the official STEP files | STL, color 3MF | MIT |
| [`Waveshare/`](Waveshare/) | 20 ESP32 boards, converted from the official STEP files | STL, color 3MF | Apache 2.0 |
| [`Espressif/`](Espressif/) | 35 ESP32 modules, converted from the official STEP files | STL, color 3MF | **CC BY-SA 4.0** |
| [`Arduino/`](Arduino/) | 30 boards and modules, converted from the official STEP files | STL, color 3MF | **CC BY-SA 4.0** |
| [`sin1s_studio/`](sin1s_studio/) | 7 boards and kits by the author | STL, color 3MF, some STEP | CC BY 4.0 |

The full list with part numbers is in [README.md](README.md). Machine-readable data is in `データ/` (`library.json`, `parts.csv`, `dimensions.csv`, `holes.csv`).

## How to use

- To get everything, click the green "Code" button and choose "Download ZIP". To get one part, open its file and download it.
- STEP and STL have the same shape. Use STEP for CAD, and 3MF if you want colors.
- For the 239 datasheet parts, Z=0 is the board or mounting surface, pins point to −Z, and the front faces −Y.
- The models are the size of the part itself. Add your own clearance when you design a case.
- Each datasheet part has a grade. **A**: the main dimensions come from drawings. **B**: some dimensions were read off a drawing or estimated. **C**: important dimensions are estimated, so measure the part first.

## Used by

- [Solidra](https://solidra.duckdns.org/), a 3D CAD app: a feature for picking electronic parts and placing them in an assembly (in development). [Example on a breadboard](https://x.com/Solidra3D/status/2137749996422545720) (in Japanese)

## License

Files outside the folders below are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Commercial use and changes are allowed with credit. If you change a shape, please say so. Example credit:

    Electronic Parts 3D Library / sin1's studio / CC BY 4.0 / https://github.com/sin1n24/electronic-parts-3d

- `M5Stack/`: MIT, Copyright (c) 2021 M5Stack
- `Adafruit/`: MIT, Copyright (c) 2016 Adafruit Industries
- `Waveshare/`: Apache License 2.0, Copyright 2026 Waveshare
- `Espressif/`: CC BY-SA 4.0, Espressif Systems, with its official exception. If you share a changed shape, share it under the same license.
- `Arduino/`: CC BY-SA 4.0, Arduino. If you share a changed shape, share it under the same license.

Files in `catalog/` starting with `m5_`, `ada_`, `ws_`, `esp_` and `ard_` follow the license of the matching folder.

Please do not sell the part data on its own as a product. Building it into software, including paid versions, or using it in designs, products, articles and videos is welcome. This is a request from the author, not an added license condition.

## Notes

- This is an unofficial project. It is not affiliated with or endorsed by Akizuki Denshi or any manufacturer. Product names are trademarks of their owners.
- The shapes were made with the help of AI (Claude).
- The data is provided "as is", without warranty of any kind. Use it at your own risk.
- Found a mistake? Please open an [issue](https://github.com/sin1n24/electronic-parts-3d/issues) or a pull request. English is fine. Measurements of real parts are very welcome.
