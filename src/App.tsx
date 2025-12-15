import { useState, useCallback, useRef } from "react";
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
  // アニメーションキー（変更するとCSSアニメーションがリスタート）
  const [armAnimationKey, setArmAnimationKey] = useState(0);
  const [foxAnimationKey, setFoxAnimationKey] = useState(0);
  const [hasSlapped, setHasSlapped] = useState(false);
  const [foxHasBeenHit, setFoxHasBeenHit] = useState(false);
  const { playPokoSound } = usePokoSound();

  // タイムアウトを追跡してクリアできるようにする
  const foxHitTimeoutRef = useRef<number | null>(null);

  // 音のタイムアウトを追跡
  const soundTimeoutRef = useRef<number | null>(null);

  const handleSlap = useCallback(
    (note: ScaleNote) => {
      // 既存のタイムアウトをクリア
      if (foxHitTimeoutRef.current) {
        clearTimeout(foxHitTimeoutRef.current);
      }
      if (soundTimeoutRef.current) {
        clearTimeout(soundTimeoutRef.current);
      }

      // 腕のアニメーションキーを更新（CSSアニメーションをリスタート）
      setHasSlapped(true);
      setArmAnimationKey((prev) => prev + 1);

      // 腕が当たるタイミング（約0.25秒後）に音とキツネの振動
      const hitTiming = 250;
      
      soundTimeoutRef.current = window.setTimeout(() => {
        const frequency = SCALE_FREQUENCIES[note];
        playPokoSound(frequency);
      }, hitTiming);

      foxHitTimeoutRef.current = window.setTimeout(() => {
        setFoxHasBeenHit(true);
        setFoxAnimationKey((prev) => prev + 1);
      }, hitTiming);
    },
    [playPokoSound]
  );

  return (
    <div className="app">
      <div className="stage">
        <div className="characters-container">
          {/* キツネ（後ろ） */}
          <div key={foxAnimationKey} className={`character fox ${foxHasBeenHit ? "hit" : ""}`}>
            <img src={foxImage} alt="キツネ" className="fox-image" />
          </div>

          {/* ウサギ（前面） */}
          <div className="character rabbit">
            <img src={rabbitImage} alt="ウサギ" className="rabbit-body" />
            <img
              key={armAnimationKey}
              src={rabbitArmImage}
              alt="ウサギの腕"
              className={`rabbit-arm ${hasSlapped ? "slapping" : ""}`}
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
