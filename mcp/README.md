# Electronic parts 3D: MCP server

[日本語](README.ja.md)

Lets an AI assistant look up real dimensions and 3D files of electronic parts while it designs an enclosure or a mechanism with you.

It reads the [electronic parts 3D library](https://github.com/sin1n24/electronic-parts-3d): 514 parts, including Raspberry Pi, Arduino, M5Stack, servos, connectors, switches and battery holders.

Ask things like:

- "What is the mounting hole spacing of an SG92R servo?"
- "Find three ESP32 boards shorter than 50 mm."
- "Give me the STEP file for an Arduino Mega and tell me its license."

## Install

You need [Node.js](https://nodejs.org/) 20 or later. There are no other dependencies and no account.

Claude Code:

```
claude mcp add -s user electronic-parts-3d -- npx -y https://sin1.studio/electronic-parts-3d/mcp/electronic-parts-3d-mcp-0.1.1.tgz
```

`-s user` makes it available in every folder. Without it, the server is added only to the folder you are in.

Claude Desktop and other apps that use a JSON settings file. In Claude Desktop, open Settings > Developer > Edit Config, add this to `claude_desktop_config.json`, and restart the app:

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

If the app cannot start `npx` on Windows, use `"command": "cmd"` and put `"/c", "npx"` at the start of `args`.

## Tools

| Tool | What it returns |
|---|---|
| `search_parts` | Parts by name, part number, Akizuki shop code, category or size |
| `get_part` | Dimensions, wire order, estimated values, cautions, grade |
| `get_holes` | Diameter and position of mounting holes and pins |
| `get_files` | STEP, STL and 3MF links, license and credit line |

All tools only read. The server sends no data except requests for the public part files.

## Limits

- The models are unofficial and most were not measured in hand. Check critical dimensions on the real part.
- Hole positions are recorded for 188 of the 514 parts. For the others the server says so instead of guessing.
- Not intended for PCB footprints or automatic wiring.
- Dimension names and notes are in Japanese. The assistant is asked to translate them.

## License

The code is [MIT](LICENSE). The 3D data is separate: each part has its own license (CC BY 4.0, CC BY-SA 4.0, MIT or Apache-2.0), and `get_files` returns it.

## Development

`npm test` runs the checks against the public data. Set `EP3D_DATA` to use another URL or a local `ai` folder.
