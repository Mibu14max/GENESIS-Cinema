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

async function main() {
  const prompt = process.argv.slice(2).join(' ') || process.env.GENESIS_PROMPT || '--demo';
  const shot = prompt === '--demo'
    ? validate({sky:'gold', flag:'saffron', wind:'strong', glide:'right'})
    : await direct(prompt);
  const root = path.join(__dirname, 'outputs');
  fs.mkdirSync(root, {recursive:true});
  const take = fs.mkdtempSync(path.join(root, 'take-'));
  fs.writeFileSync(path.join(take, 'shot.json'), JSON.stringify(shot, null, 2));
  console.log('Rendering in', take);
  const proc = spawnSync(process.env.BLENDER_EXE || 'blender',
    ['-b','-t','4','--factory-startup','--python-exit-code','1','-P',path.join(__dirname,'scene.py')],
    {stdio:'inherit', env:{...process.env, TAKE:take}});
  if (proc.error) throw proc.error;
  if (proc.status !== 0 || !fs.statSync(path.join(take,'Kurukshetra.mp4')).size)
    throw Error('Render failed.');
  console.log('Saved video and Blender scene in', take);
}
module.exports = {validate, direct};
if (require.main === module) main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
