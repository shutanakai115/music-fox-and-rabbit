import { useCallback, useRef } from "react";

// =====================================================
// 🎵 ポコッ音の調整パラメータ
// =====================================================

const SOUND_CONFIG = {
  duration: 0.15, // 音の長さ (秒)
  volume: 0.5, // 音量 (0-1)
  type: "sine" as OscillatorType, // 波形
  // 周波数の下降率（ポコッ感を出す）
  frequencyDropRatio: 0.5, // 開始周波数の何倍まで下げるか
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

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    return audioContextRef.current;
  }, []);

  const playPokoSound = useCallback(
    (frequency: number) => {
      const audioContext = getAudioContext();

      // AudioContextがsuspended状態の場合は再開
      if (audioContext.state === "suspended") {
        audioContext.resume();
      }

      const now = audioContext.currentTime;
      const { duration, volume, type, frequencyDropRatio } = SOUND_CONFIG;

      // オシレーターとゲインノードを作成
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.type = type;

      // 周波数: 高→低にスライドして「ポコッ」感を出す
      oscillator.frequency.setValueAtTime(frequency, now);
      oscillator.frequency.exponentialRampToValueAtTime(
        frequency * frequencyDropRatio,
        now + duration
      );

      // 音量: 急速に減衰
      gainNode.gain.setValueAtTime(volume, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);

      // 接続
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      // 再生
      oscillator.start(now);
      oscillator.stop(now + duration + 0.01);
    },
    [getAudioContext]
  );

  return { playPokoSound };
}
