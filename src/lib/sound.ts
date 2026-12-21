import type { SoundEngine } from "@/components/world/worldState";

export function createSoundEngine(): SoundEngine {
  let ctx: AudioContext | null = null;
  let engineOsc: OscillatorNode | null = null;
  let engineFilter: BiquadFilterNode | null = null;
  let engineGain: GainNode | null = null;
  let driftSource: AudioBufferSourceNode | null = null;
  let driftFilter: BiquadFilterNode | null = null;
  let driftGain: GainNode | null = null;
  let noiseBuffer: AudioBuffer | null = null;
  let enabled = false;
  let lastThudMs = 0;

  function ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (ctx) return ctx;

    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return null;

    // Safari and iOS block audio output until the context is created/resumed inside a user gesture.
    ctx = new AudioCtor();

    engineOsc = ctx.createOscillator();
    engineOsc.type = "sawtooth";
    engineOsc.frequency.value = 50;

    engineFilter = ctx.createBiquadFilter();
    engineFilter.type = "lowpass";
    engineFilter.frequency.value = 300;
    engineFilter.Q.value = 1.4;

    engineGain = ctx.createGain();
    engineGain.gain.value = 0;

    engineOsc.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(ctx.destination);
    engineOsc.start();

    const sampleCount = Math.floor(ctx.sampleRate * 0.6);
    noiseBuffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const channel = noiseBuffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      channel[i] = Math.random() * 2 - 1;
    }

    driftSource = ctx.createBufferSource();
    driftSource.buffer = noiseBuffer;
    driftSource.loop = true;

    driftFilter = ctx.createBiquadFilter();
    driftFilter.type = "bandpass";
    driftFilter.frequency.value = 950;
    driftFilter.Q.value = 0.8;

    driftGain = ctx.createGain();
    driftGain.gain.value = 0;

    driftSource.connect(driftFilter);
    driftFilter.connect(driftGain);
    driftGain.connect(ctx.destination);
    driftSource.start();

    return ctx;
  }

  function handleVisibilityChange() {
    if (!ctx) return;
    if (document.hidden || !enabled) {
      void ctx.suspend();
    } else {
      void ctx.resume();
    }
  }

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", handleVisibilityChange);
  }

  return {
    setEnabled(next: boolean) {
      enabled = next;
      if (enabled) {
        const audioCtx = ensureContext();
        if (audioCtx && !document.hidden) {
          void audioCtx.resume();
        }
      } else if (ctx) {
        if (engineGain) {
          engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
        }
        if (driftGain) {
          driftGain.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
        }
        void ctx.suspend();
      }
    },

    update(speedNorm: number, skidNorm = 0) {
      if (!ctx || !engineOsc || !engineFilter || !engineGain) return;
      if (!enabled || document.hidden || ctx.state !== "running") return;

      const clamped = Math.max(0, Math.min(1, speedNorm));
      const clampedSkid = Math.max(0, Math.min(1, skidNorm));
      const now = ctx.currentTime;
      engineOsc.frequency.setTargetAtTime(48 + clamped * 96, now, 0.06);
      engineFilter.frequency.setTargetAtTime(280 + clamped * 940, now, 0.06);
      engineGain.gain.setTargetAtTime(0.01 + clamped * 0.028, now, 0.08);

      if (driftGain && driftFilter) {
        driftFilter.frequency.setTargetAtTime(800 + clampedSkid * 650, now, 0.06);
        driftGain.gain.setTargetAtTime(clampedSkid * 0.026, now, 0.05);
      }
    },

    thud(intensity: number) {
      if (!ctx || !noiseBuffer || !enabled || document.hidden) return;
      if (ctx.state !== "running") return;

      const nowMs = performance.now();
      if (nowMs - lastThudMs < 80) return;
      lastThudMs = nowMs;

      const level = Math.max(0.05, Math.min(1, intensity));
      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 540;

      const gain = ctx.createGain();
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(level * 0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(now);
      source.stop(now + 0.13);
    },

    dispose() {
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      }
      enabled = false;
      if (engineOsc) {
        try {
          engineOsc.stop();
        } catch {
          // Ignore if oscillator was already stopped.
        }
        engineOsc.disconnect();
        engineOsc = null;
      }
      if (driftSource) {
        try {
          driftSource.stop();
        } catch {
          // Ignore if source was already stopped.
        }
        driftSource.disconnect();
        driftSource = null;
      }
      engineFilter?.disconnect();
      engineGain?.disconnect();
      driftFilter?.disconnect();
      driftGain?.disconnect();
      engineFilter = null;
      engineGain = null;
      driftFilter = null;
      driftGain = null;
      noiseBuffer = null;
      if (ctx) {
        void ctx.close();
        ctx = null;
      }
    },
  };
}
