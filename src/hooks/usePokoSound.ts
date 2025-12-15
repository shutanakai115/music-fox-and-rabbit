import { useCallback, useRef } from "react";

// =====================================================
// 🎵 ポコッ音の調整パラメータ
// =====================================================

const SOUND_CONFIG = {
  // メイン音
  main: {
    duration: 0.12,
    volume: 0.4,
    type: "sine" as OscillatorType,
    frequencyMultiplier: 1.5, // 1.5倍高い音に
    frequencyDropRatio: 0.5,
  },
  // 重ねる音（倍音）
  harmonic: {
    duration: 0.08,
    volume: 0.15, // 控えめに
    type: "triangle" as OscillatorType,
    frequencyMultiplier: 2.5, // さらに高い倍音
    frequencyDropRatio: 0.4,
  },
  // リバーブ設定
  reverb: {
    enabled: true,
    decay: 0.3, // リバーブの長さ（秒）
    wetGain: 0.15, // リバーブの量（控えめに）
  },
};

// 音階の周波数定義（1オクターブ）
export const SCALE_FREQUENCIES = {
  C4: 262, // ド
  D4: 294, // レ
  E4: 330, // ミ
  F4: 349, // ファ
  G4: 392, // ソ
  A4: 440, // ラ
  B4: 494, // シ
  C5: 523, // ド（高）
} as const;

export function usePokoSound() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const reverbNodeRef = useRef<ConvolverNode | null>(null);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    return audioContextRef.current;
  }, []);

  // シンプルなリバーブ用インパルス応答を生成
  const createReverbImpulse = useCallback(
    (audioContext: AudioContext, decay: number) => {
      const sampleRate = audioContext.sampleRate;
      const length = sampleRate * decay;
      const impulse = audioContext.createBuffer(2, length, sampleRate);

      for (let channel = 0; channel < 2; channel++) {
        const channelData = impulse.getChannelData(channel);
        for (let i = 0; i < length; i++) {
          // 指数関数的に減衰するノイズ
          channelData[i] =
            (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2);
        }
      }

      return impulse;
    },
    []
  );

  const getReverbNode = useCallback(
    (audioContext: AudioContext) => {
      if (!reverbNodeRef.current) {
        const convolver = audioContext.createConvolver();
        convolver.buffer = createReverbImpulse(
          audioContext,
          SOUND_CONFIG.reverb.decay
        );
        reverbNodeRef.current = convolver;
      }
      return reverbNodeRef.current;
    },
    [createReverbImpulse]
  );

  const playPokoSound = useCallback(
    (frequency: number) => {
      const audioContext = getAudioContext();

      if (audioContext.state === "suspended") {
        audioContext.resume();
      }

      const now = audioContext.currentTime;
      const { main, harmonic, reverb } = SOUND_CONFIG;

      // ドライ（直接音）用のゲイン
      const dryGain = audioContext.createGain();
      dryGain.gain.setValueAtTime(1, now);
      dryGain.connect(audioContext.destination);

      // ウェット（リバーブ）用のゲイン
      let wetGain: GainNode | null = null;
      if (reverb.enabled) {
        wetGain = audioContext.createGain();
        wetGain.gain.setValueAtTime(reverb.wetGain, now);
        const reverbNode = getReverbNode(audioContext);
        wetGain.connect(reverbNode);
        reverbNode.connect(audioContext.destination);
      }

      // メイン音を再生
      const mainOsc = audioContext.createOscillator();
      const mainGain = audioContext.createGain();
      const mainFreq = frequency * main.frequencyMultiplier;

      mainOsc.type = main.type;
      mainOsc.frequency.setValueAtTime(mainFreq, now);
      mainOsc.frequency.exponentialRampToValueAtTime(
        mainFreq * main.frequencyDropRatio,
        now + main.duration
      );

      mainGain.gain.setValueAtTime(main.volume, now);
      mainGain.gain.exponentialRampToValueAtTime(0.001, now + main.duration);

      mainOsc.connect(mainGain);
      mainGain.connect(dryGain);
      if (wetGain) mainGain.connect(wetGain);

      mainOsc.start(now);
      mainOsc.stop(now + main.duration + 0.01);

      // 倍音を再生（重ねる音）
      const harmonicOsc = audioContext.createOscillator();
      const harmonicGain = audioContext.createGain();
      const harmonicFreq = frequency * harmonic.frequencyMultiplier;

      harmonicOsc.type = harmonic.type;
      harmonicOsc.frequency.setValueAtTime(harmonicFreq, now);
      harmonicOsc.frequency.exponentialRampToValueAtTime(
        harmonicFreq * harmonic.frequencyDropRatio,
        now + harmonic.duration
      );

      harmonicGain.gain.setValueAtTime(harmonic.volume, now);
      harmonicGain.gain.exponentialRampToValueAtTime(
        0.001,
        now + harmonic.duration
      );

      harmonicOsc.connect(harmonicGain);
      harmonicGain.connect(dryGain);
      if (wetGain) harmonicGain.connect(wetGain);

      harmonicOsc.start(now);
      harmonicOsc.stop(now + harmonic.duration + 0.01);
    },
    [getAudioContext, getReverbNode]
  );

  return { playPokoSound };
}
