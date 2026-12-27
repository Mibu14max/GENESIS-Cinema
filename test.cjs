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

const {parse} = require('./cinema.cjs');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

test('default and demo match dawn', () => {
  assert.deepEqual(parse([]), parse(['--preset','dawn']));
  assert.deepEqual(parse(['--demo']), parse([]));
});
test('preview keeps the same controls for each distinct look', () => {
  const looks = ['dawn','twilight','ember'].map(name => {
    const plan = parse(['--preview','--preset',name]);
    assert.equal(plan.preview,true);
    assert.deepEqual(plan.shot,parse(['--preset',name]).shot);
    return plan.shot.sky;
  });
  assert.equal(new Set(looks).size,3);
});
test('preserves ordinary prompt text', () => {
  assert.equal(parse(['--preview','red','flags']).prompt,'red flags');
});
test('invalid options never fall through to inference', () => {
  for (const args of [['--preset','constructor'],['--preset'],['--replay'],['--demo','x'],['--bad']])
    assert.throws(()=>parse(args));
});
test('replay validates controls and discards unrelated data', t => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(),'cinema-test-'));
  const file = path.join(folder,'shot.json');
  t.after(()=>{fs.unlinkSync(file);fs.rmdirSync(folder)});
  fs.writeFileSync(file,JSON.stringify({...shot, prompt:'private'}));
  assert.deepEqual(parse(['--replay',file]).shot,shot);
  for (const data of ['{}','{',' '.repeat(17000)]) {
    fs.writeFileSync(file,data);
    assert.throws(()=>parse(['--replay',file]));
  }
});

test('local director accepts only validated controls from a simulated model', async t => {
  t.mock.method(os, 'freemem', () => 8 * 2**30);
  t.mock.method(global, 'fetch', async (url, options) => {
    assert.equal(url, 'http://127.0.0.1:11434/api/generate');
    assert.equal(options.redirect, 'error');
    assert.equal(JSON.parse(options.body).keep_alive, 0);
    return {ok:true, json:async()=>({response:JSON.stringify({...shot, command:'ignored'})})};
  });
  assert.deepEqual(await direct('calm sky'), shot);
});

test('local director rejects malformed model JSON', async t => {
  t.mock.method(os, 'freemem', () => 8 * 2**30);
  t.mock.method(global, 'fetch', async () => ({
    ok:true, json:async () => ({response:'{"sky":'})
  }));
  await assert.rejects(direct('blue sky'), SyntaxError);
});

test('local director rejects a model response with unsupported wind', async t => {
  t.mock.method(os, 'freemem', () => 8 * 2**30);
  t.mock.method(global, 'fetch', async () => ({
    ok:true, json:async () => ({response:JSON.stringify({...shot, wind:'sideways'})})
  }));
  await assert.rejects(direct('flags in a breeze'), /Invalid shot control: wind/);
});

test('low memory stops the request before contacting Ollama', async t => {
  t.mock.method(os, 'freemem', () => 2**30);
  const network = t.mock.method(global, 'fetch', async () => assert.fail());
  await assert.rejects(direct('blue flags'), /Low memory/);
  assert.equal(network.mock.callCount(), 0);
});
