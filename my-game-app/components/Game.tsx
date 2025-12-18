'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Player } from '../lib/game/Player';
import { Enemy } from '../lib/game/Enemy';
import { Bullet } from '../lib/game/Bullet';
import { PowerUp } from '../lib/game/PowerUp';
import { Boss } from '../lib/game/Boss';
import { Explosion } from '../lib/game/Explosion';
import { KeyState, EnemyType } from '../lib/game/types';
import { GAME_CONFIG, SCORE_CONFIG, POWERUP_CONFIG, BOSS_CONFIG } from '../lib/game/constants';
import { circleCollision, randomInt } from '../lib/game/utils';
import HUD from './HUD';
import GameOver from './GameOver';
import Victory from './Victory';

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState({
    score: 0,
    stage: 1,
    isGameOver: false,
    isPaused: false,
    isVictory: false,
  });
  const [playerState, setPlayerState] = useState({
    hp: 3,
    maxHp: 3,
    powerUpLevel: 0 as 0 | 1 | 2 | 3 | 4,
  });
  const [keys, setKeys] = useState<KeyState>({
    w: false,
    a: false,
    s: false,
    d: false,
    space: false,
  });

  const gameObjectsRef = useRef<{
    player: Player | null;
    enemies: Enemy[];
    bullets: Bullet[];
    powerUps: PowerUp[];
    boss: Boss | null;
    explosions: Explosion[];
    enemySpawnTimer: number;
    enemiesDefeated: number;
  }>({
    player: null,
    enemies: [],
    bullets: [],
    powerUps: [],
    boss: null,
    explosions: [],
    enemySpawnTimer: 0,
    enemiesDefeated: 0,
  });

  // キー入力処理
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'w') setKeys(prev => ({ ...prev, w: true }));
      if (key === 'a') setKeys(prev => ({ ...prev, a: true }));
      if (key === 's') setKeys(prev => ({ ...prev, s: true }));
      if (key === 'd') setKeys(prev => ({ ...prev, d: true }));
      if (key === ' ') setKeys(prev => ({ ...prev, space: true }));
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'w') setKeys(prev => ({ ...prev, w: false }));
      if (key === 'a') setKeys(prev => ({ ...prev, a: false }));
      if (key === 's') setKeys(prev => ({ ...prev, s: false }));
      if (key === 'd') setKeys(prev => ({ ...prev, d: false }));
      if (key === ' ') setKeys(prev => ({ ...prev, space: false }));
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // ゲーム初期化
  const initGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const player = new Player(canvas.width / 2, canvas.height - 100);
    gameObjectsRef.current = {
      player,
      enemies: [],
      bullets: [],
      powerUps: [],
      boss: null,
      explosions: [],
      enemySpawnTimer: 0,
      enemiesDefeated: 0,
    };

    setGameState({
      score: 0,
      stage: 1,
      isGameOver: false,
      isPaused: false,
      isVictory: false,
    });
    setPlayerState({
      hp: 3,
      maxHp: 3,
      powerUpLevel: 0,
    });
  }, []);

  // ゲームループ
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 初期化
    if (!gameObjectsRef.current.player) {
      initGame();
    }

    let animationFrameId: number;
    let lastTime = 0;

    const gameLoop = (currentTime: number) => {
      const deltaTime = currentTime - lastTime;
      lastTime = currentTime;

      if (gameState.isPaused || gameState.isGameOver || gameState.isVictory) {
        animationFrameId = requestAnimationFrame(gameLoop);
        return;
      }

      const { player, enemies, bullets, powerUps, boss, explosions } = gameObjectsRef.current;

      if (!player || !player.isActive) {
        if (!gameState.isGameOver) {
          setGameState(prev => ({ ...prev, isGameOver: true }));
        }
        animationFrameId = requestAnimationFrame(gameLoop);
        return;
      }

      // クリア
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // プレイヤー更新
      player.update(keys, canvas.width, canvas.height);
      
      // プレイヤー状態を更新
      setPlayerState({
        hp: player.hp,
        maxHp: player.maxHp,
        powerUpLevel: player.powerUpLevel,
      });

      // プレイヤーの弾発射（自動発射）
      const newBullets = player.fire();
      gameObjectsRef.current.bullets.push(...newBullets);

      // レベル4の追尾ミサイル
      if (player.powerUpLevel >= 4) {
        const missile = player.fireMissile();
        if (missile) {
          gameObjectsRef.current.bullets.push(missile);
        }
      }

      // 敵の出現
      if (!boss) {
        gameObjectsRef.current.enemySpawnTimer++;
        const spawnInterval = Math.max(
          GAME_CONFIG.ENEMY_SPAWN_INTERVAL_MIN,
          GAME_CONFIG.ENEMY_SPAWN_INTERVAL -
            (gameState.stage - 1) * GAME_CONFIG.ENEMY_SPAWN_INTERVAL_DECREASE
        );

        if (gameObjectsRef.current.enemySpawnTimer >= spawnInterval) {
          gameObjectsRef.current.enemySpawnTimer = 0;
          const enemyTypes: EnemyType[] = ['square', 'circle', 'triangle'];
          const type = enemyTypes[randomInt(0, enemyTypes.length)];
          const x = randomInt(50, canvas.width - 50);
          const enemy = new Enemy(x, -30, type);
          gameObjectsRef.current.enemies.push(enemy);
        }
      }

      // ボス出現チェック（ステージ1の最後）
      if (
        !boss &&
        gameState.stage === GAME_CONFIG.BOSS_STAGE &&
        gameObjectsRef.current.enemiesDefeated >=
          gameState.stage * GAME_CONFIG.STAGE_ENEMY_COUNT
      ) {
        const boss = new Boss(canvas.width / 2, BOSS_CONFIG.POSITION_Y);
        gameObjectsRef.current.boss = boss;
      }

      // 敵の更新と発射
      for (const enemy of enemies) {
        enemy.update(player.position);
        const enemyBullets = enemy.fire(player.position);
        gameObjectsRef.current.bullets.push(...enemyBullets);
      }

      // ボスの更新と発射
      if (boss && boss.isActive) {
        boss.update();
        const bossBullets = boss.fire(player.position);
        gameObjectsRef.current.bullets.push(...bossBullets);
      }

      // 弾の更新（ミサイルの追尾のために敵のリストも渡す）
      for (const bullet of bullets) {
        bullet.update(player.position, enemies);
      }

      // パワーアップの更新（自機の位置を渡して吸引処理）
      for (const powerUp of powerUps) {
        powerUp.update(player.position);
      }

      // エフェクトの更新
      for (const explosion of explosions) {
        explosion.update();
      }

      // 衝突判定：プレイヤーの弾 vs 敵
      for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];
        if (bullet.type !== 'player' || !bullet.isActive) continue;

        for (let j = enemies.length - 1; j >= 0; j--) {
          const enemy = enemies[j];
          if (!enemy.isActive) continue;

          if (
            circleCollision(
              bullet.position,
              bullet.getHitboxRadius(),
              enemy.position,
              enemy.getHitboxRadius()
            )
          ) {
            bullet.isActive = false;
            enemy.takeDamage(bullet.damage);

            if (!enemy.isActive) {
              // 敵を倒した
              let score = 100;
              if (enemy.type === 'square') score = SCORE_CONFIG.ENEMY_SQUARE;
              else if (enemy.type === 'circle') score = SCORE_CONFIG.ENEMY_CIRCLE;
              else if (enemy.type === 'triangle') score = SCORE_CONFIG.ENEMY_TRIANGLE;
              setGameState(prev => ({ ...prev, score: prev.score + score }));
              gameObjectsRef.current.enemiesDefeated++;

              // 爆発エフェクト
              const explosion = new Explosion(enemy.position.x, enemy.position.y, enemy.color);
              gameObjectsRef.current.explosions.push(explosion);

              // パワーアップアイテム出現（50%の確率）
              if (Math.random() < POWERUP_CONFIG.DROP_RATE) {
                const powerUp = new PowerUp(enemy.position.x, enemy.position.y);
                gameObjectsRef.current.powerUps.push(powerUp);
              }
            }
          }
        }

        // プレイヤーの弾 vs ボス
        if (boss && boss.isActive) {
          if (
            circleCollision(
              bullet.position,
              bullet.getHitboxRadius(),
              boss.position,
              boss.getHitboxRadius()
            )
          ) {
            bullet.isActive = false;
            boss.takeDamage(bullet.damage);

            if (!boss.isActive) {
              setGameState(prev => ({ ...prev, score: prev.score + SCORE_CONFIG.BOSS }));
              const explosion = new Explosion(boss.position.x, boss.position.y, boss.color);
              gameObjectsRef.current.explosions.push(explosion);
              // ボス討伐でクリア
              setGameState(prev => ({ ...prev, isVictory: true }));
            }
          }
        }
      }

      // 衝突判定：敵の弾 vs プレイヤー
      for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];
        if (bullet.type === 'player' || !bullet.isActive) continue;

        if (
          circleCollision(
            bullet.position,
            bullet.getHitboxRadius(),
            player.position,
            player.getHitboxRadius()
          )
        ) {
          bullet.isActive = false;
          player.takeDamage(bullet.damage);

          if (!player.isActive) {
            const explosion = new Explosion(player.position.x, player.position.y, player.color);
            gameObjectsRef.current.explosions.push(explosion);
          }
        }
      }

      // 衝突判定：パワーアップ vs プレイヤー
      for (let i = powerUps.length - 1; i >= 0; i--) {
        const powerUp = powerUps[i];
        if (!powerUp.isActive) continue;

        if (
          circleCollision(
            powerUp.position,
            powerUp.getHitboxRadius(),
            player.position,
            player.getHitboxRadius()
          )
        ) {
          powerUp.isActive = false;
          player.powerUp();
        }
      }

      // ボスの弾 vs プレイヤー
      for (const bullet of bullets) {
        if (bullet.type === 'boss' && bullet.isActive) {
          if (
            circleCollision(
              bullet.position,
              bullet.getHitboxRadius(),
              player.position,
              player.getHitboxRadius()
            )
          ) {
            bullet.isActive = false;
            player.takeDamage(bullet.damage);

            if (!player.isActive) {
              const explosion = new Explosion(player.position.x, player.position.y, player.color);
              gameObjectsRef.current.explosions.push(explosion);
            }
          }
        }
      }

      // ステージ進行（ボスステージ以降は進行しない）
      if (
        gameObjectsRef.current.enemiesDefeated >=
        gameState.stage * GAME_CONFIG.STAGE_ENEMY_COUNT
      ) {
        if (gameState.stage < GAME_CONFIG.BOSS_STAGE) {
          setGameState(prev => ({ ...prev, stage: prev.stage + 1 }));
        }
      }

      // アクティブでないオブジェクトを削除
      gameObjectsRef.current.bullets = bullets.filter(b => b.isActive);
      gameObjectsRef.current.enemies = enemies.filter(e => e.isActive);
      gameObjectsRef.current.powerUps = powerUps.filter(p => p.isActive);
      gameObjectsRef.current.explosions = explosions.filter(e => e.isActive);

      // 描画
      player.draw(ctx);
      for (const enemy of enemies) {
        enemy.draw(ctx);
      }
      if (boss) {
        boss.draw(ctx);
      }
      for (const bullet of bullets) {
        bullet.draw(ctx);
      }
      for (const powerUp of powerUps) {
        powerUp.draw(ctx);
      }
      for (const explosion of explosions) {
        explosion.draw(ctx);
      }

      animationFrameId = requestAnimationFrame(gameLoop);
    };

    animationFrameId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [keys, gameState, initGame]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black relative">
      <canvas
        ref={canvasRef}
        width={GAME_CONFIG.CANVAS_WIDTH}
        height={GAME_CONFIG.CANVAS_HEIGHT}
        className="border border-gray-800"
      />
      <HUD
        score={gameState.score}
        hp={playerState.hp}
        maxHp={playerState.maxHp}
        stage={gameState.stage}
        powerUpLevel={playerState.powerUpLevel}
      />
      {gameState.isGameOver && (
        <GameOver
          score={gameState.score}
          stage={gameState.stage}
          onRestart={initGame}
        />
      )}
      {gameState.isVictory && (
        <Victory
          score={gameState.score}
          stage={gameState.stage}
          onRestart={initGame}
        />
      )}
    </div>
  );
}

