const test = require('node:test');
const assert = require('node:assert/strict');
const {validate,direct} = require('./cinema.cjs');
const shot = {sky:'gold', flag:'red', wind:'strong', glide:'left'};
test('keeps only controls', () => assert.deepEqual(validate({...shot, prompt:'private', file:'other'}),shot));
test('rejects missing or invalid controls', () => {
  for (const k of Object.keys(shot)) assert.throws(()=>validate({...shot,[k]:'invalid'}));
  assert.throws(()=>validate({}));
});
test('rejects blank prompts before contacting Ollama', async () => {
  await assert.rejects(direct('  '), /prompt/);
});
