'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {spawnSync} = require('node:child_process');

const choices = {
  sky: ['gold', 'crimson', 'blue'],
  flag: ['saffron', 'red', 'blue'],
  wind: ['strong', 'calm'],
  glide: ['right', 'left']
};

function validate(input) {
  const shot = {};
  for (const [key, allowed] of Object.entries(choices)) {
    if (!allowed.includes(input?.[key])) throw Error('Invalid shot control: ' + key);
    shot[key] = input[key];
  }
  return shot;
}

async function direct(prompt) {
  if (!prompt.trim()) throw Error('Please enter a prompt.');
  if (os.freemem() < 5.8 * 2**30) throw Error('Low memory. Try --demo.');
  const response = await fetch('http://127.0.0.1:11434/api/generate', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(120000),
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      model: 'qwen3:8b', format: 'json', think: false, stream: false, keep_alive: 0,
      prompt: 'Return JSON with one value per key from ' + JSON.stringify(choices) + '. Scene: ' + prompt,
      options: {num_ctx: 1024, num_predict: 96, temperature: 0}
    })
  });
  if (!response.ok) throw Error('Check local Ollama and qwen3:8b. HTTP ' + response.status);
  return validate(JSON.parse((await response.json()).response));
}

const presets = {
  dawn: {sky:'gold', flag:'saffron', wind:'strong', glide:'right'},
  twilight: {sky:'blue', flag:'blue', wind:'calm', glide:'left'},
  ember: {sky:'crimson', flag:'red', wind:'strong', glide:'left'}
};

function parse(args) {
  const preview = args[0] === '--preview';
  if (preview) args = args.slice(1);
  const [mode, value] = args;
  if (!mode || (mode === '--demo' && args.length === 1))
    return {preview, shot:validate(presets.dawn)};
  if (mode === '--preset' && args.length === 2 && Object.hasOwn(presets,value))
    return {preview, shot:validate(presets[value])};
  if (mode === '--replay' && args.length === 2) {
    if (!fs.statSync(value).isFile() || fs.statSync(value).size > 16384)
      throw Error('Expected a small shot.json file');
    return {preview, shot:validate(JSON.parse(fs.readFileSync(value,'utf8')))};
  }
  if (mode.startsWith('--')) throw Error('Use [--preview] followed by --demo, --preset dawn|twilight|ember, --replay FILE or a quoted prompt.');
  return {preview, prompt:args.join(' ')};
}

async function main() {
  const args = process.argv.slice(2);
  const plan = !args.length && process.env.GENESIS_PROMPT
    ? {prompt:process.env.GENESIS_PROMPT} : parse(args);
  const blender = process.env.BLENDER_EXE || 'blender';
  const check = spawnSync(blender, ['--version'], {encoding:'utf8', timeout:15000});
  if (check.status !== 0 || !check.stdout.includes('Blender'))
    throw Error('Cannot start Blender. Set BLENDER_EXE to the executable path.');
  const shot = plan.shot || await direct(plan.prompt);
  const root = path.join(__dirname, 'outputs');
  fs.mkdirSync(root, {recursive:true});
  const take = fs.mkdtempSync(path.join(root, 'take-'));
  fs.writeFileSync(path.join(take, 'shot.json'), JSON.stringify(shot, null, 2));
  console.log('Rendering in', take);
  const env = {...process.env, TAKE:take, CINEMA_PREVIEW:plan.preview ? '1':'0'};
  delete env.GENESIS_PROMPT;
  const proc = spawnSync(blender,
    ['-b','-t','4','--factory-startup','--python-exit-code','1','-P',path.join(__dirname,'scene.py')],
    {stdio:'inherit', env});
  if (proc.error) throw proc.error;
  const file = plan.preview ? 'preview.png' : 'Kurukshetra.mp4';
  if (proc.status !== 0 || !fs.existsSync(path.join(take,file)) || !fs.statSync(path.join(take,file)).size)
    throw Error('Render failed.');
  console.log('Saved', path.join(take,file));
}
module.exports = {validate, direct, parse};
if (require.main === module) main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
