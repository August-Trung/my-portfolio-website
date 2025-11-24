
// utils/audioSynth.ts

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let ambienceNodes: { source: AudioBufferSourceNode, gain: GainNode } | null = null;

const initAudio = () => {
  if (!audioCtx) {
    const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
    audioCtx = new AudioContextClass();
    masterGain = audioCtx.createGain();
    masterGain.connect(audioCtx.destination);
    masterGain.gain.value = 0.3; // Global volume
  }
};

// Export a function to manually resume audio (to be called on first user interaction)
export const resumeAudioContext = () => {
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
};

// --- AMBIENCE GENERATOR ---
export const playAmbience = (type: 'rain' | 'server' | 'static') => {
    initAudio();
    if (!audioCtx || !masterGain) return;

    // Stop existing ambience
    stopAmbience();

    const bufferSize = 2 * audioCtx.sampleRate;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);

    // Generate White Noise
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    const noiseSource = audioCtx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const noiseGain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    // Configure specific texture
    switch(type) {
        case 'rain':
            // Pink-ish noise (Lowpass)
            filter.type = 'lowpass';
            filter.frequency.value = 800;
            noiseGain.gain.value = 0.15;
            break;
        case 'server':
            // Brown-ish noise (Low Lowpass + High Gain)
            filter.type = 'lowpass';
            filter.frequency.value = 120;
            noiseGain.gain.value = 0.4;
            break;
        case 'static':
            // Pure White Noise (Bandpass to be less harsh)
            filter.type = 'bandpass';
            filter.frequency.value = 1000;
            filter.Q.value = 1;
            noiseGain.gain.value = 0.05;
            break;
    }

    // Connect graph
    noiseSource.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(masterGain);
    
    noiseSource.start();

    // Fade in
    noiseGain.gain.setValueAtTime(0, audioCtx.currentTime);
    noiseGain.gain.linearRampToValueAtTime(
        type === 'server' ? 0.4 : (type === 'rain' ? 0.15 : 0.05), 
        audioCtx.currentTime + 2
    );

    ambienceNodes = { source: noiseSource, gain: noiseGain };
};

export const stopAmbience = () => {
    if (ambienceNodes && audioCtx) {
        // Fade out
        const { source, gain } = ambienceNodes;
        gain.gain.cancelScheduledValues(audioCtx.currentTime);
        gain.gain.setValueAtTime(gain.gain.value, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1);
        
        setTimeout(() => {
            source.stop();
            source.disconnect();
            gain.disconnect();
        }, 1100);
        
        ambienceNodes = null;
    }
};


export const playSound = (type: 'hover' | 'click' | 'typing' | 'success' | 'error' | 'godMode' | 'startup' | 'processing') => {
  initAudio();
  if (!audioCtx || !masterGain) return;

  // CRITICAL FIX: If the browser is blocking audio (suspended) and this is an automatic sound
  // (startup or processing), CANCEL IT immediately. 
  // Do not let it queue up to play later when the user clicks.
  if (audioCtx.state === 'suspended') {
     if (type === 'startup' || type === 'processing') {
         return; 
     }
     // For interactive sounds (click/hover), try to resume. 
     // Usually these work because they happen inside a user event handler.
     audioCtx.resume().catch(() => {});
  }

  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.connect(gain);
  gain.connect(masterGain);

  switch (type) {
    case 'hover':
      // High pitched, very short sine wave (Tick)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, t);
      osc.frequency.exponentialRampToValueAtTime(1200, t + 0.05);
      gain.gain.setValueAtTime(0.05, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.start(t);
      osc.stop(t + 0.05);
      break;

    case 'click':
      // Sharp square wave (Blip)
      osc.type = 'square';
      osc.frequency.setValueAtTime(400, t);
      osc.frequency.exponentialRampToValueAtTime(100, t + 0.1);
      gain.gain.setValueAtTime(0.05, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.start(t);
      osc.stop(t + 0.1);
      break;

    case 'typing':
      // Mechanical click - randomized pitch
      osc.type = 'triangle';
      const randomFreq = 200 + Math.random() * 100;
      osc.frequency.setValueAtTime(randomFreq, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.start(t);
      osc.stop(t + 0.05);
      break;

    case 'success':
      // Ascending Arpeggio
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, t);
      osc.frequency.setValueAtTime(554.37, t + 0.1); // C#
      osc.frequency.setValueAtTime(659.25, t + 0.2); // E
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.4);
      osc.start(t);
      osc.stop(t + 0.4);
      break;

    case 'error':
      // Sawtooth buzz
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(100, t);
      osc.frequency.linearRampToValueAtTime(50, t + 0.2);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.2);
      osc.start(t);
      osc.stop(t + 0.2);
      break;
      
    case 'godMode':
      // Epic sweep
      osc.type = 'sine';
      osc.frequency.setValueAtTime(200, t);
      osc.frequency.exponentialRampToValueAtTime(880, t + 1.5);
      
      // Add a second oscillator for harmony
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.connect(gain2);
      gain2.connect(masterGain);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(100, t);
      osc2.frequency.exponentialRampToValueAtTime(440, t + 1.5);
      
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.5);
      gain.gain.linearRampToValueAtTime(0, t + 2);
      
      gain2.gain.setValueAtTime(0, t);
      gain2.gain.linearRampToValueAtTime(0.1, t + 0.5);
      gain2.gain.linearRampToValueAtTime(0, t + 2);
      
      osc.start(t);
      osc.stop(t + 2);
      osc2.start(t);
      osc2.stop(t + 2);
      break;

    case 'startup':
        // Only play if context is running
        osc.type = 'square';
        osc.frequency.setValueAtTime(50, t);
        osc.frequency.exponentialRampToValueAtTime(600, t + 1.0);
        
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.15, t + 0.5);
        gain.gain.linearRampToValueAtTime(0, t + 1.2);
        
        // Add LFO for "computing" texture
        const lfo = audioCtx.createOscillator();
        lfo.type = 'square';
        lfo.frequency.value = 15;
        const lfoGain = audioCtx.createGain();
        lfoGain.gain.value = 500;
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start(t);
        lfo.stop(t + 1.2);

        osc.start(t);
        osc.stop(t + 1.2);
        break;

    case 'processing':
        // Quick digital blip
        osc.type = 'sawtooth';
        // Randomize pitch slightly
        const pitch = 800 + Math.random() * 400;
        osc.frequency.setValueAtTime(pitch, t);
        osc.frequency.linearRampToValueAtTime(pitch - 200, t + 0.03);
        
        gain.gain.setValueAtTime(0.05, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
        
        osc.start(t);
        osc.stop(t + 0.03);
        break;
  }
};
