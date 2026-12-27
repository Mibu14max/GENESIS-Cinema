# GENESIS Cinema

**One battlefield, three lighting studies.** Render a five-second Kurukshetra shot in Blender on a CPU. Choose a preset, check one frame, then render the take. A local language model can also interpret a direction such as "blue flags, calm wind, glide left."

![Animated comparison of Dawn, Twilight and Ember, with a bronze wheel, wind-driven flags and drifting dust](preview.png)

*Dawn, Twilight and Ember in sequence. The lightweight preview samples the renders at a reduced frame rate. Each full shot is silent H.264 at 960 x 408, 24 fps, 120 frames.*

## First frame on Windows

1. Install [Node.js 22](https://nodejs.org/en/download) and [Blender 4.3.2](https://download.blender.org/release/Blender4.3/). Download this repository and extract it to a writable folder.
2. Open PowerShell in that folder. If Blender is already on PATH, skip the first command. Otherwise adjust the example path to your installation.
3. Run the preview and open the printed PNG path.

~~~powershell
$env:BLENDER_EXE = "C:\Program Files\Blender Foundation\Blender 4.3\blender.exe"
node cinema.cjs --preview --preset dawn
~~~

Prefer a menu? Double-click **Cinema.cmd** when Blender is on PATH, or run it from the same PowerShell window with the variable set. Choose a preset and press P for frame 60 or V for video. Presets need no npm install, model download or account.

## First frame on Linux

Install [Node.js 22](https://nodejs.org/en/download) and [Blender 4.3.2](https://download.blender.org/release/Blender4.3/), then open a shell in a writable copy of this repository. Check the versions and locate Blender on PATH:

~~~sh
node --version
command -v blender
blender --version
node cinema.cjs --preview --preset dawn
~~~

If Blender is not on PATH, replace the example below with the path to your Blender executable (not its containing folder). Keep the quotes if the path contains spaces.

~~~sh
BLENDER_EXE="/path/to/Blender 4.3.2/blender" node cinema.cjs --preview --preset dawn
~~~

Open the PNG path printed by the launcher. Each run creates a separate `outputs/take-*` folder containing `preview.png` (frame 60) and `shot.json` (the four validated shot controls). Preset previews run without npm install, Ollama or model downloads.

Both launch methods were verified on Debian GNU/Linux 13 (x86-64) with Node.js 22.16.0 and Blender 4.3.2.

## Render the demonstrations

| Look | Camera and motion | Command |
| --- | --- | --- |
| Dawn | Right glide, saffron flags in strong wind | node cinema.cjs --preset dawn |
| Twilight | Left glide, blue flags in calm wind | node cinema.cjs --preset twilight |
| Ember | Left glide, red flags in strong wind | node cinema.cjs --preset ember |

Every render gets a new folder under outputs. A preview saves preview.png and shot.json. Video mode saves Kurukshetra.mp4, an editable Kurukshetra.blend and shot.json. The default and --demo both select Dawn.

## Direct a variation

Optional prompt mode uses a running local [Ollama](https://ollama.com/) service with qwen3:8b installed. The first command below downloads the model if needed. Skip it if the model is already installed.

~~~powershell
ollama pull qwen3:8b
node cinema.cjs --preview "Crimson sky, blue flags, calm wind, glide right"
~~~

The model selects four controls. It cannot change the location, add characters or generate arbitrary Blender code.

| Control | Allowed values |
| --- | --- |
| sky | gold, crimson, blue |
| flag | saffron, red, blue |
| wind | strong, calm |
| glide | right, left |

**Keep the take you liked.** Copy the actual path to shot.json from the preview folder into the next command. Replay uses the validated settings directly, so no second model call is needed.

~~~powershell
node cinema.cjs --replay ".\outputs\take-EXAMPLE\shot.json"
~~~

Replay restores the creative controls, not a guarantee of identical pixels across Blender versions. You can also edit the four values by hand. Keep the JSON under 16 KiB.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Cannot start Blender | Set BLENDER_EXE to the executable, not its folder. Confirm the version with Blender's About dialog. |
| Low memory | Close other heavy applications or select a preset. The AI preflight checks for 5.8 GiB free. Peak usage varies. |
| Connection failure or timeout | Check that Ollama is running on port 11434 and that ollama list includes qwen3:8b. The request times out after two minutes. |
| Invalid shot control | Use the exact values above or edit a preset's shot.json and replay it. |
| Missing video | Check free disk space, folder permissions and the first Blender error. Use the tested 4.3.2 build. |

## How it works

The Node launcher validates controls and starts Blender in background mode with four CPU threads. The scene script builds the wheel, terrain, flags and birds procedurally. A fixed random seed keeps particle placement consistent. Calm wind stretches the flag cycle from 32 to 64 frames. Preview mode renders just the middle frame.

## Privacy and contributions

Only prompt mode sends the description to local Ollama at 127.0.0.1:11434. The launcher saves only the four controls in shot.json. Shell history, process listings and service logs may retain prompts. Use fictional inputs. Keep generated files private, especially Blender scenes and logs that may contain local paths.

Run **node test.cjs** to check presets, prompt parsing, replay and input validation without Blender or Ollama. For rendering changes, compare the three presets at frame 60 and check the full animation for jumps. Include operating system, Blender and Node versions in bug reports. Redact paths and private prompts. The ignore rules exclude new filenames by default.

## License

[MIT](LICENSE) covers this repository. Blender, Node.js, Ollama and model weights are separate dependencies with their own terms.
