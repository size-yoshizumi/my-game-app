// ゲーム定数

import { Position } from './types';

// プレイヤー設定
export const PLAYER_CONFIG = {
  HP: 3,
  SPEED: 2.5, // 半分に変更（5 → 2.5）
  SIZE: 30,
  HITBOX_RADIUS: 10, // 自機サイズの約1/3
  ROTATION_SPEED: 0.03, // ドリル回転速度
  COLOR: '#00ff00', // 緑
  HITBOX_COLOR: '#ff0000', // やられ判定の色（赤）
} as const;

// 敵設定
export const ENEMY_CONFIG = {
  HP: 1,
  SQUARE: {
    COLOR: '#ff00ff', // マゼンタ
    SIZE: 25,
    BULLET_SPEED: 2, // 半分に変更（4 → 2）
    FIRE_RATE: 60, // フレーム間隔
  },
  CIRCLE: {
    COLOR: '#00ffff', // シアン
    SIZE: 25,
    BULLET_SPEED: 1.5, // 半分に変更（3 → 1.5）
    FIRE_RATE: 30,
  },
  TRIANGLE: {
    COLOR: '#ffff00', // 黄色
    SIZE: 25,
    BULLET_SPEED: 1.75, // 半分に変更（3.5 → 1.75）
    FIRE_RATE: 90,
  },
  ROTATION_SPEED_MIN: 0.01,
  ROTATION_SPEED_MAX: 0.05,
} as const;

// ボス設定
export const BOSS_CONFIG = {
  HP: 80,
  SIZE: 60,
  COLOR: '#ff0080', // ピンク
  POSITION_Y: 150, // 画面上部からの距離
  BULLET_SPEED: 2, // 半分に変更（4 → 2）
  ATTACK_PATTERN_INTERVAL: 300, // 攻撃パターン切り替え間隔（フレーム）
  ROTATION_SPEED: 0.03,
  HOMING_DURATION: 180, // 追尾弾の追尾時間（フレーム、約3秒）
} as const;

// 弾設定
export const BULLET_CONFIG = {
  PLAYER: {
    COLOR: '#00ff00', // 緑
    SIZE: 5,
    SPEED: 8,
    DAMAGE: 1,
  },
  ENEMY: {
    SIZE: 4,
    SPEED: 2, // 半分に変更（4 → 2）
    DAMAGE: 1,
  },
  BOSS: {
    SIZE: 6,
    SPEED: 2.5, // 半分に変更（5 → 2.5）
    DAMAGE: 1,
  },
} as const;

// パワーアップ設定
export const POWERUP_CONFIG = {
  SIZE: 15,
  COLOR: '#ff00ff',
  DROP_RATE: 0.5, // 50%の確率
  FALL_SPEED: 2,
  ATTRACTION_DISTANCE: 100, // 吸引開始距離
  ATTRACTION_SPEED: 3, // 吸引速度
} as const;

// パワーアップレベル別設定
export const POWERUP_LEVELS = {
  0: {
    FIRE_RATE: 30, // フレーム間隔
    BULLET_COUNT: 1,
    ANGLE_SPREAD: 0,
    HAS_MISSILE: false,
  },
  1: {
    FIRE_RATE: 20, // 連射速度アップ
    BULLET_COUNT: 1,
    ANGLE_SPREAD: 0,
    HAS_MISSILE: false,
  },
  2: {
    FIRE_RATE: 20, // レベル1の連射速度を維持
    BULLET_COUNT: 3, // 3way弾
    ANGLE_SPREAD: 15, // 度
    HAS_MISSILE: false,
  },
  3: {
    FIRE_RATE: 12, // さらに連射速度アップ
    BULLET_COUNT: 3, // 3way弾を維持
    ANGLE_SPREAD: 15, // 度
    HAS_MISSILE: false,
  },
  4: {
    FIRE_RATE: 12, // レベル3の連射速度を維持
    BULLET_COUNT: 3, // 3way弾を維持
    ANGLE_SPREAD: 15, // 度
    HAS_MISSILE: true, // 追尾ミサイル
    MISSILE_INTERVAL: 60, // 1秒間隔（60FPS想定）
  },
} as const;

// ゲーム設定
export const GAME_CONFIG = {
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 600,
  SCROLL_SPEED: 1,
  ENEMY_SPAWN_INTERVAL: 120, // フレーム間隔
  ENEMY_SPAWN_INTERVAL_DECREASE: 5, // ステージごとの減少
  ENEMY_SPAWN_INTERVAL_MIN: 60,
  STAGE_ENEMY_COUNT: 20, // 1ステージあたりの敵数
  BOSS_STAGE: 1, // ボス出現ステージ
} as const;

// スコア設定
export const SCORE_CONFIG = {
  ENEMY_SQUARE: 100,
  ENEMY_CIRCLE: 150,
  ENEMY_TRIANGLE: 200,
  BOSS: 5000,
} as const;

// エフェクト設定
export const EFFECT_CONFIG = {
  EXPLOSION_PARTICLES: 20,
  EXPLOSION_LIFE: 30,
  EXPLOSION_SPEED: 3,
} as const;

// 正二十面体の頂点座標（2D投影用、簡略化版）
// 正二十面体を2Dに投影した形状（12頂点）
const phi = (1 + Math.sqrt(5)) / 2; // 黄金比
export const ICOSAHEDRON_VERTICES: Position[] = [
  // 上部のリング（5頂点）
  { x: 0, y: -1 },
  { x: Math.cos(0 * Math.PI * 2 / 5) * 0.894, y: -0.447 },
  { x: Math.cos(1 * Math.PI * 2 / 5) * 0.894, y: -0.447 },
  { x: Math.cos(2 * Math.PI * 2 / 5) * 0.894, y: -0.447 },
  { x: Math.cos(3 * Math.PI * 2 / 5) * 0.894, y: -0.447 },
  { x: Math.cos(4 * Math.PI * 2 / 5) * 0.894, y: -0.447 },
  // 下部のリング（5頂点）
  { x: Math.cos(0 * Math.PI * 2 / 5 + Math.PI / 5) * 0.894, y: 0.447 },
  { x: Math.cos(1 * Math.PI * 2 / 5 + Math.PI / 5) * 0.894, y: 0.447 },
  { x: Math.cos(2 * Math.PI * 2 / 5 + Math.PI / 5) * 0.894, y: 0.447 },
  { x: Math.cos(3 * Math.PI * 2 / 5 + Math.PI / 5) * 0.894, y: 0.447 },
  { x: Math.cos(4 * Math.PI * 2 / 5 + Math.PI / 5) * 0.894, y: 0.447 },
  // 最下部
  { x: 0, y: 1 },
];

// 正二十面体の辺（頂点インデックスのペア、簡略化版）
export const ICOSAHEDRON_EDGES: [number, number][] = [
  // 上部の頂点から中央リングへ
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5],
  // 中央リングの接続
  [1, 2], [2, 3], [3, 4], [4, 5], [5, 1],
  // 中央リングから下部リングへ
  [1, 6], [2, 7], [3, 8], [4, 9], [5, 10],
  // 下部リングの接続
  [6, 7], [7, 8], [8, 9], [9, 10], [10, 6],
  // 下部リングから最下部へ
  [6, 11], [7, 11], [8, 11], [9, 11], [10, 11],
  // 追加の接続（より完全な形状のため）
  [1, 7], [2, 8], [3, 9], [4, 10], [5, 6],
];

