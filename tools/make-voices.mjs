// Records every line in voices.js with Kokoro-82M (Apache 2.0) and packs the clips into voice/.
// Needs ffmpeg, `npm i phonemizer onnxruntime-node` in some folder, and from huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX
// the model, tokenizer.json and the voices named in voices.js.
// Usage: node make-voices.mjs <folder with node_modules> <folder with the model> <folder for clips> <part> <of>   then   ... pack
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { VOICES, spoken, key } from '../voices.js';

const [libs, model, clips, part, of = '1'] = process.argv.slice(2), RATE = 24000;
// Names the English dictionary gets wrong, spelled in sounds. These skip the accent.
const SAY = { Bombay: 'bɒmbˈeː', Pintu: 'pˈɪnʈuː', Deshpande: 'ɖeːʃpˈaːɳɖeː', Kashibai: 'kˈaːʃiːbaːiː', Sunanda: 'sʊnˈəndaː', Irani: 'ɪrˈaːniː', Shinde: 'ʃˈɪndeː', Ustad: 'ʊsʈˈaːd', Karim: 'kəɾˈiːm', Ganpat: 'ɡˈəɳpət', 'Leela-aaji': 'lˈiːlaː ˈaːdʒiː', Raja: 'ɾˈaːdʒaː', Toofan: 'ʈuːfˈaːn', Sagar: 'sˈaːɡəɾ', Mahal: 'məhˈɛl', Khandala: 'kʰəɳɖˈaːlaː', Pune: 'pˈuːneː', bhaiya: 'bʱˈəjjaː', dal: 'dˈaːl', Alcock: 'ˈɔːlkɒk', sarangi: 'sˈaːɾəŋɡiː', tiffins: 'ʈˈɪfɪns', tiffin: 'ʈˈɪfɪn' };
const filter = (v) => [`asetrate=${Math.round(RATE * v.pitch)}`, `aresample=${RATE}`, `atempo=${(1 / Math.max(0.9, Math.min(1.2, v.pitch))).toFixed(3)}`, v.old && 'vibrato=f=5.4:d=0.16', v.set && 'highpass=f=260,lowpass=f=6200,tremolo=f=5:d=0.05', v.radio && 'highpass=f=420,lowpass=f=2700,acrusher=bits=9:mix=0.35,tremolo=f=0.7:d=0.18', 'highpass=f=110,equalizer=f=260:t=o:w=1.4:g=-4,equalizer=f=3400:t=o:w=1.6:g=5,treble=g=6:f=6000,acompressor=threshold=-20dB:ratio=2.5:attack=6:release=90', 'loudnorm=I=-16:TP=-1.5', `aresample=${RATE}`].filter(Boolean).join();
const jobs = [...new Map(spoken().map(([who, line]) => [key(who, line), { who, line, v: VOICES[who] }]))].map(([k, j]) => ({ ...j, k, file: `${clips}/${createHash('sha1').update(k + JSON.stringify(j.v) + filter(j.v) + JSON.stringify(SAY) + (j.v.accent ? 2 : '')).digest('hex').slice(0, 16)}.mp3` }));

if (part === 'pack') {
  const index = {}, parts = []; let at = 0;
  for (const j of jobs) { const clip = readFileSync(j.file); index[j.k] = [at, clip.length]; parts.push(clip); at += clip.length; }
  writeFileSync(new URL('../voice/clips.bin', import.meta.url), Buffer.concat(parts)); writeFileSync(new URL('../voice/index.json', import.meta.url), JSON.stringify(index));
  console.log(`${jobs.length} clips, ${(at / 1e6).toFixed(1)} MB`);
} else if (part === 'list') console.log(JSON.stringify(jobs.map(({ who, line, file }) => ({ who, line, file }))));
else {
  mkdirSync(clips, { recursive: true });
  const need = createRequire(`${libs}/x.js`), { phonemize } = await import(pathToFileURL(need.resolve('phonemizer'))), ort = need('onnxruntime-node');
  const vocab = JSON.parse(readFileSync(`${model}/tokenizer.json`)).model.vocab, session = await ort.InferenceSession.create(readFileSync(`${model}/model.onnx`), { intraOpNumThreads: 2 });
  const loaded = {}, voice = (n) => (loaded[n] ??= ((b) => new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)))(readFileSync(`${model}/${n}.bin`)));
  // Only the consonants before a vowel are curled back: at the end of a word they vanish, and "lift" turns into "leaf".
  const indian = (p) => p.replace(/əʊ|oʊ/g, 'oː').replace(/eɪ/g, 'eː').replace(/ɹ/g, 'ɾ').replace(/ɜː/g, 'əɾ').replace(/ɐ/g, 'ə').replace(/t(?=[aeiouɑɐɒɔəɛɜɪʊʌæˈˌ])/g, 'ʈ').replace(/d(?=[aeiouɑɐɒɔəɛɜɪʊʌæˈˌ])/g, 'ɖ').replace(/ᵻ/g, 'ɪ');
  const names = new RegExp(`(${Object.keys(SAY).join('|')})(?![a-z])`);
  const sounds = async (text, accent) => {
    let out = '';
    for (const piece of text.replace(/[“”()]/g, '').replace(/’/g, "'").split(/([,.!?;:…]+\s*)/)) {
      if (/^[,.!?;:…]/.test(piece)) { out = `${out.trimEnd()}${piece[0]} `; continue; }
      for (const bit of piece.split(names)) if (SAY[bit]) out += `${SAY[bit]} `; else if (/^'s\b/.test(bit)) { const rest = bit.slice(2).trim(); out = `${out.trimEnd()}z ${rest ? await sounds(rest, accent) : ''} `; } else if (/\w/.test(bit)) { const p = (await phonemize(bit.trim(), 'en-gb')).join(' ').trim(); out += `${accent ? indian(p) : p} `; }
    }
    return out.trim();
  };
  let made = 0;
  for (const [n, j] of jobs.entries()) {
    if (n % of !== +part || existsSync(j.file)) continue;
    const ids = [...await sounds(j.line, j.v.accent)].map((c) => vocab[c]).filter((x) => x !== undefined), row = Math.min(ids.length - 1, 509) * 256, style = new Float32Array(256);
    for (const [name, share] of Object.entries(j.v.mix)) voice(name).subarray(row, row + 256).forEach((x, i) => { style[i] += x * share; });
    const out = await session.run({ input_ids: new ort.Tensor('int64', BigInt64Array.from([0, ...ids, 0].map(BigInt)), [1, ids.length + 2]), style: new ort.Tensor('float32', style, [1, 256]), speed: new ort.Tensor('float32', Float32Array.of(j.v.speed), [1]) });
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', '-', '-af', filter(j.v), '-ac', '1', '-b:a', '48k', '-map_metadata', '-1', '-write_xing', '0', j.file], { input: Buffer.from(Float32Array.from(out[session.outputNames[0]].data).buffer) });
    made++;
  }
  console.log(`part ${part}: ${made} recorded`);
}
