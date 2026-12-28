# 🎛️ BeatForge — Browser Music Studio

<div align="center">
<img src="assets/demo.svg" alt="BeatForge — animated demo" width="100%"/>
</div>


> A real music studio with **zero audio files** — every sound is synthesized live by the Web Audio API.

**▶ Live demo:** https://iliyasarete.github.io/BeatForge/

## ✨ Features
- 🥁 **16-step drum sequencer** — Kick / Snare / Hi-Hat / Clap. Click pads, click track names to preview sounds.
- 🎹 **Playable piano synth** — 2 octaves, 4 waveforms (saw/square/triangle/sine), computer-keyboard playing (`A W S E D F…`)
- 🎛️ **Presets** — House, Trap, Chill, Rock + Random beat generator + Clear. BPM 60–200, volume control.
- 📊 **Live frequency visualizer** — AnalyserNode spectrum bars reacting to your sound.
- ⏺️ **Record & download** your jam (MediaRecorder → audio file).

## 🧪 The hard parts (explained in-app too)
- **Synthesized drums:** kick = sine pitch-drop 160→42 Hz; snare/hats/clap = filtered noise bursts with envelopes — no samples.
- **Sample-accurate scheduling:** look-ahead scheduler (25 ms timer, 120 ms window) so steps land on time even if the tab jitters.
- **Routing:** everything → master gain → analyser → destination + MediaStreamDestination (for recording).

## 🚀 Run
Open `index.html` — hit Play, then click the grid. Spacebar toggles playback. 🎧 recommended.

## ❤️ Author
Made by [@iliyasarete](https://github.com/iliyasarete) · MIT License
