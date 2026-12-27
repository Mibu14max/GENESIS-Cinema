# GENESIS Cinema

Render a five-second, silent Kurukshetra dawn shot on a CPU. A procedural Blender scene combines a bronze chariot wheel, moving pennants, dust and a camera glide. An optional local language model translates a prompt into four controls.

![Golden dawn over the battlefield with a bronze wheel and pennants](preview.png)

## First render

Install Node.js 22 and Blender 4.3.2. No npm packages or model downloads are needed for the demo. Open a terminal in this folder. If Blender is on PATH, run the second line alone. Otherwise adjust the first line to your installation in PowerShell.

~~~powershell
$env:BLENDER_EXE = "C:\Program Files\Blender Foundation\Blender 4.3\blender.exe"
node cinema.cjs --demo
~~~

Each run creates outputs/take-... containing shot.json, Kurukshetra.blend and Kurukshetra.mp4 (960 x 408, 24 fps, H.264). The renderer uses four CPU threads. Keep the folder writable. On Windows, double-click Cinema.cmd if Blender is on PATH or BLENDER_EXE is set in your environment.

## Direct a variation

Start local Ollama with qwen3:8b installed. Run one job at a time. The prompt mode checks for 5.8 GiB free before requesting inference. That check cannot guarantee adequate memory.

~~~text
node cinema.cjs "Crimson sky, red flags, calm wind, glide left"
~~~

Choose gold, crimson or blue for the upper sky, saffron, red or blue for the flags, strong or calm wind, and left or right for the glide. The scene and duration are fixed. The model cannot add characters or locations. If the model returns invalid settings, retry with the exact choices or use the demo.

## Privacy and contributions

Prompt mode sends text to Ollama on 127.0.0.1:11434. Only validated settings are written to shot.json. Shell history and external tools may retain prompts. Use fictional examples. Keep generated files private, especially Blender files that may contain local paths.

Run node test.cjs before submitting changes. For a new control, update the validator, renderer and tests together. The ignore file allows only reviewed filenames. Add new public filenames explicitly after checking their contents. Include Blender and Node versions in bug reports and redact paths from logs.

MIT license for this repository. Blender, Node.js, Ollama and model weights are separate dependencies with their own terms.
