// クリア/リザルト画面コンポーネント

interface VictoryProps {
  score: number;
  stage: number;
  onRestart: () => void;
}

export default function Victory({ score, stage, onRestart }: VictoryProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-90 z-50">
      <div className="text-center text-white">
        <h2 className="text-5xl font-bold mb-4 text-green-400 animate-pulse">VICTORY!</h2>
        <div className="mb-2 text-xl text-cyan-400">ボス討伐成功</div>
        <div className="mb-8 space-y-3">
          <div>
            <span className="text-cyan-400">Final Score: </span>
            <span className="text-yellow-400 text-3xl font-bold">{score.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-cyan-400">Stage Cleared: </span>
            <span className="text-yellow-400 text-2xl">{stage}</span>
          </div>
        </div>
        <button
          onClick={onRestart}
          className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-colors text-lg"
        >
          PLAY AGAIN
        </button>
      </div>
    </div>
  );
}


