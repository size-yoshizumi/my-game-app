// HUDコンポーネント

interface HUDProps {
  score: number;
  hp: number;
  maxHp: number;
  stage: number;
  powerUpLevel: number;
}

export default function HUD({ score, hp, maxHp, stage, powerUpLevel }: HUDProps) {
  return (
    <div className="absolute top-4 left-4 text-white font-mono text-sm">
      <div className="mb-2">
        <span className="text-cyan-400">SCORE: </span>
        <span className="text-yellow-400">{score.toLocaleString()}</span>
      </div>
      <div className="mb-2">
        <span className="text-cyan-400">STAGE: </span>
        <span className="text-yellow-400">{stage}</span>
      </div>
      <div className="mb-2">
        <span className="text-cyan-400">HP: </span>
        <span className={hp > 1 ? 'text-green-400' : 'text-red-400'}>
          {hp}/{maxHp}
        </span>
      </div>
      <div className="mb-2">
        <span className="text-cyan-400">POWER: </span>
        <span className="text-purple-400">Lv.{powerUpLevel}</span>
      </div>
      <div className="mt-4 text-xs text-gray-400">
        <div>WASD: Move | Auto Fire</div>
      </div>
    </div>
  );
}

