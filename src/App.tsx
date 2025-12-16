import { useCallback, useRef } from "react";
import { usePokoSound, SCALE_FREQUENCIES } from "./hooks/usePokoSound";

type ScaleNote = keyof typeof SCALE_FREQUENCIES;
import foxImage from "./assets/fox.png";
import rabbitImage from "./assets/rabbit.png";
import rabbitArmImage from "./assets/rabbit-arm.png";
import "./App.css";

// 音階ボタンの定義
const SCALE_BUTTONS: { note: ScaleNote; label: string }[] = [
  { note: "C4", label: "ド" },
  { note: "D4", label: "レ" },
  { note: "E4", label: "ミ" },
  { note: "F4", label: "ファ" },
  { note: "G4", label: "ソ" },
  { note: "A4", label: "ラ" },
  { note: "B4", label: "シ" },
  { note: "C5", label: "ド" },
];

function App() {
  const { playPokoSound } = usePokoSound();

  // タイムアウトを追跡してクリアできるようにする
  const foxHitTimeoutRef = useRef<number | null>(null);
  const soundTimeoutRef = useRef<number | null>(null);
  
  // DOM参照
  const armRef = useRef<HTMLImageElement>(null);
  const foxRef = useRef<HTMLDivElement>(null);

  const handleSlap = useCallback(
    (note: ScaleNote) => {
      // 既存のタイムアウトをクリア
      if (foxHitTimeoutRef.current) {
        clearTimeout(foxHitTimeoutRef.current);
      }
      if (soundTimeoutRef.current) {
        clearTimeout(soundTimeoutRef.current);
      }

      // アニメーションを再起動
      const arm = armRef.current;
      if (arm) {
        arm.classList.remove('slapping');
        // requestAnimationFrameで確実に再描画を待つ
        requestAnimationFrame(() => {
          arm.classList.add('slapping');
        });
      }

      // 腕が当たるタイミング（約0.25秒後）に音とキツネの振動
      const hitTiming = 250;
      
      soundTimeoutRef.current = window.setTimeout(() => {
        const frequency = SCALE_FREQUENCIES[note];
        playPokoSound(frequency);
      }, hitTiming);

      foxHitTimeoutRef.current = window.setTimeout(() => {
        // キツネのアニメーションを再起動
        const fox = foxRef.current;
        if (fox) {
          fox.classList.remove('hit');
          requestAnimationFrame(() => {
            fox.classList.add('hit');
          });
        }
      }, hitTiming);
    },
    [playPokoSound]
  );

  return (
    <div className="app">
      <div className="stage">
        <div className="characters-container">
          {/* キツネ（後ろ） */}
          <div ref={foxRef} className="character fox">
            <img src={foxImage} alt="キツネ" className="fox-image" />
          </div>

          {/* ウサギ（前面） */}
          <div className="character rabbit">
            <img src={rabbitImage} alt="ウサギ" className="rabbit-body" />
            <img
              ref={armRef}
              src={rabbitArmImage}
              alt="ウサギの腕"
              className="rabbit-arm"
            />
          </div>
        </div>
      </div>

      {/* 音階ボタン */}
      <div className="scale-buttons">
        {SCALE_BUTTONS.map(({ note, label }) => (
          <button
            key={note}
            className="scale-button"
            data-note={note}
            onClick={() => handleSlap(note)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default App;
