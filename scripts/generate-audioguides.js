/**
 * Genera la audioguía de cada artefacto del catálogo:
 *
 * 1. Arma el guion (nombre, cultura y época, descripción) frase por frase.
 * 2. Locuta cada frase con una voz en español de Windows (System.Speech).
 * 3. Une las frases con una pausa breve y las codifica en MP3 con ffmpeg:
 *    `public/audio/<id>.mp3`.
 * 4. Guarda los tiempos de cada frase para los subtítulos sincronizados:
 *    `src/data/audioguides.json`.
 *
 * Uso: `pnpm generate:audioguides` (solo en Windows, con ffmpeg en el PATH).
 */
import { execFileSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ARTIFACTS } from '../src/data/artifacts.js';
import { buildCues, buildScript } from './lib/audioguide.js';

const VOICE = 'Microsoft Sabina Desktop';
// Un poco más lenta que la velocidad normal, como una guía de museo
const VOICE_RATE = -1;
const SAMPLE_RATE = 22050;
const GAP_SECONDS = 0.45;
const MP3_BITRATE = '48k';

const AUDIO_DIR = 'public/audio';
const UTF8_BOM = String.fromCharCode(0xfeff);
const CUES_FILE = 'src/data/audioguides.json';

/** Locuta cada texto en su archivo WAV (PCM 16 bits, mono) en un solo proceso. */
function synthesize(jobs, workDir) {
  const jobsFile = path.join(workDir, 'jobs.json');
  writeFileSync(jobsFile, JSON.stringify(jobs), 'utf8');
  const script = `
Add-Type -AssemblyName System.Speech
$jobs = Get-Content -Raw -Encoding UTF8 '${jobsFile}' | ConvertFrom-Json
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.SelectVoice('${VOICE}')
$synth.Rate = ${VOICE_RATE}
$format = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(${SAMPLE_RATE}, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
foreach ($job in $jobs) {
  $synth.SetOutputToWaveFile($job.out, $format)
  $synth.Speak($job.text)
}
$synth.SetOutputToNull()
$synth.Dispose()
`;
  const scriptFile = path.join(workDir, 'speak.ps1');
  // BOM para que Windows PowerShell lea el script como UTF-8 (tildes)
  writeFileSync(scriptFile, `${UTF8_BOM}${script}`, 'utf8');
  execFileSync(
    'powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', scriptFile],
    {
      stdio: 'inherit',
    }
  );
}

/** Muestras PCM (bloque `data`) de un WAV. */
function readPcm(file) {
  const wav = readFileSync(file);
  let offset = 12;
  while (offset < wav.length) {
    const id = wav.toString('ascii', offset, offset + 4);
    const size = wav.readUInt32LE(offset + 4);
    if (id === 'data') return wav.subarray(offset + 8, offset + 8 + size);
    offset += 8 + size;
  }
  throw new Error(`WAV sin datos: ${file}`);
}

function wavHeader(dataSize) {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVEfmt ', 8, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(SAMPLE_RATE, 24);
  header.writeUInt32LE(SAMPLE_RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(dataSize, 40);
  return header;
}

function main() {
  const workDir = mkdtempSync(path.join(tmpdir(), 'audioguias-'));
  mkdirSync(AUDIO_DIR, { recursive: true });

  const scripts = ARTIFACTS.map((artifact) => ({
    artifact,
    lines: buildScript(artifact),
  }));
  const jobs = scripts.flatMap(({ artifact, lines }) =>
    lines.map((line, i) => ({
      text: line.speech,
      out: path.join(workDir, `${artifact.id}-${i}.wav`),
    }))
  );
  console.log(`Locutando ${jobs.length} frases de ${scripts.length} piezas…`);
  synthesize(jobs, workDir);

  const silence = Buffer.alloc(Math.round(GAP_SECONDS * SAMPLE_RATE) * 2);
  const guides = {};
  for (const { artifact, lines } of scripts) {
    const pcm = lines.map((_, i) =>
      readPcm(path.join(workDir, `${artifact.id}-${i}.wav`))
    );
    const durations = pcm.map((data) => data.length / 2 / SAMPLE_RATE);
    const joined = Buffer.concat(
      pcm.flatMap((data, i) => (i === 0 ? [data] : [silence, data]))
    );
    const wavFile = path.join(workDir, `${artifact.id}.wav`);
    writeFileSync(wavFile, Buffer.concat([wavHeader(joined.length), joined]));

    const file = `${artifact.id}.mp3`;
    execFileSync('ffmpeg', [
      '-y',
      '-loglevel',
      'error',
      '-i',
      wavFile,
      '-ac',
      '1',
      '-b:a',
      MP3_BITRATE,
      path.join(AUDIO_DIR, file),
    ]);

    const cues = buildCues(lines, durations, GAP_SECONDS);
    guides[artifact.id] = { file, duration: cues.at(-1).end, cues };
    console.log(
      `  ${file}: ${guides[artifact.id].duration.toFixed(1)} s, ${cues.length} frases`
    );
  }

  writeFileSync(CUES_FILE, `${JSON.stringify(guides, null, 2)}\n`, 'utf8');
  rmSync(workDir, { recursive: true, force: true });
  console.log(
    `Listo: ${scripts.length} audioguías en ${AUDIO_DIR} y subtítulos en ${CUES_FILE}`
  );
}

main();
