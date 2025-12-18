// ゲームオーバー画面コンポーネント

interface GameOverProps {
  score: number;
  stage: number;
  onRestart: () => void;
}

export default function GameOver({ score, stage, onRestart }: GameOverProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-80 z-50">
      <div className="text-center text-white">
        <h2 className="text-4xl font-bold mb-4 text-red-400">GAME OVER</h2>
        <div className="mb-6 space-y-2">
          <div>
            <span className="text-cyan-400">Final Score: </span>
            <span className="text-yellow-400 text-2xl">{score.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-cyan-400">Stage Reached: </span>
            <span className="text-yellow-400 text-xl">{stage}</span>
          </div>
        </div>
        <button
          onClick={onRestart}
          className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded transition-colors"
        >
          RESTART
        </button>
      </div>
    </div>
  );
}


