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
  const [hasSlapped, setHasSlapped] = useState(false);
  const [foxHasBeenHit, setFoxHasBeenHit] = useState(false);
  const { playPokoSound } = usePokoSound();

  // タイムアウトを追跡してクリアできるようにする
  const foxHitTimeoutRef = useRef<number | null>(null);

  // 音のタイムアウトを追跡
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

      // アニメーションを再起動するために一度クラスを削除して再追加
      if (armRef.current) {
        armRef.current.classList.remove('slapping');
        // ブラウザに再描画を強制
        void armRef.current.offsetWidth;
        armRef.current.classList.add('slapping');
      }

      setHasSlapped(true);

      // 腕が当たるタイミング（約0.25秒後）に音とキツネの振動
      const hitTiming = 250;
      
      soundTimeoutRef.current = window.setTimeout(() => {
        const frequency = SCALE_FREQUENCIES[note];
        playPokoSound(frequency);
      }, hitTiming);

      foxHitTimeoutRef.current = window.setTimeout(() => {
        setFoxHasBeenHit(true);
        
        // キツネのアニメーションを再起動
        if (foxRef.current) {
          foxRef.current.classList.remove('hit');
          void foxRef.current.offsetWidth;
          foxRef.current.classList.add('hit');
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
          <div ref={foxRef} className={`character fox ${foxHasBeenHit ? "hit" : ""}`}>
            <img src={foxImage} alt="キツネ" className="fox-image" />
          </div>

          {/* ウサギ（前面） */}
          <div className="character rabbit">
            <img src={rabbitImage} alt="ウサギ" className="rabbit-body" />
            <img
              ref={armRef}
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
