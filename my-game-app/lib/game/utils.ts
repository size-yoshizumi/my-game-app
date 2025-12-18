// ユーティリティ関数

import { Position } from './types';

/**
 * 2点間の距離を計算
 */
export function distance(p1: Position, p2: Position): number {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * 円形衝突判定
 */
export function circleCollision(
  pos1: Position,
  radius1: number,
  pos2: Position,
  radius2: number
): boolean {
  const dist = distance(pos1, pos2);
  return dist < radius1 + radius2;
}

/**
 * 角度をラジアンに変換
 */
export function degToRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * ラジアンを角度に変換
 */
export function radToDeg(radians: number): number {
  return (radians * 180) / Math.PI;
}

/**
 * 2点間の角度を計算（ラジアン）
 */
export function angleBetween(p1: Position, p2: Position): number {
  return Math.atan2(p2.y - p1.y, p2.x - p1.x);
}

/**
 * ベクトルを正規化
 */
export function normalize(vx: number, vy: number): { vx: number; vy: number } {
  const length = Math.sqrt(vx * vx + vy * vy);
  if (length === 0) return { vx: 0, vy: 0 };
  return { vx: vx / length, vy: vy / length };
}

/**
 * 点を回転させる
 */
export function rotatePoint(
  point: Position,
  center: Position,
  angle: number
): Position {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const dx = point.x - center.x;
  const dy = point.y - center.y;
  return {
    x: center.x + dx * cos - dy * sin,
    y: center.y + dx * sin + dy * cos,
  };
}

/**
 * 3D座標を2Dに投影
 */
export function project3D(
  x: number,
  y: number,
  z: number,
  distance: number = 500
): Position {
  const scale = distance / (distance + z);
  return {
    x: x * scale,
    y: y * scale,
  };
}

/**
 * 3D点をY軸中心に回転
 */
export function rotateY3D(
  x: number,
  y: number,
  z: number,
  angle: number
): { x: number; y: number; z: number } {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: x * cos + z * sin,
    y: y,
    z: -x * sin + z * cos,
  };
}

/**
 * 3D点をX軸中心に回転
 */
export function rotateX3D(
  x: number,
  y: number,
  z: number,
  angle: number
): { x: number; y: number; z: number } {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: x,
    y: y * cos - z * sin,
    z: y * sin + z * cos,
  };
}

/**
 * 3D点をZ軸中心に回転
 */
export function rotateZ3D(
  x: number,
  y: number,
  z: number,
  angle: number
): { x: number; y: number; z: number } {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: x * cos - y * sin,
    y: x * sin + y * cos,
    z: z,
  };
}

/**
 * 3Dワイヤーフレームで四角形を描画
 */
export function drawWireframeSquare(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  
  // 3D立方体の頂点（中心を原点として）
  const half = size / 2;
  const vertices3D = [
    [-half, -half, -half],
    [half, -half, -half],
    [half, half, -half],
    [-half, half, -half],
    [-half, -half, half],
    [half, -half, half],
    [half, half, half],
    [-half, half, half],
  ];

  // 回転と投影
  const vertices2D = vertices3D.map(v => {
    let [vx, vy, vz] = v;
    // Y軸回転
    const rotated = rotateY3D(vx, vy, vz, rotation);
    // Z軸回転（追加の回転）
    const rotated2 = rotateZ3D(rotated.x, rotated.y, rotated.z, rotation * 0.5);
    const projected = project3D(rotated2.x, rotated2.y, rotated2.z);
    return { x: projected.x + x, y: projected.y + y };
  });

  // 辺を描画
  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 0], // 前面
    [4, 5], [5, 6], [6, 7], [7, 4], // 後面
    [0, 4], [1, 5], [2, 6], [3, 7], // 接続
  ];

  ctx.beginPath();
  for (const [i1, i2] of edges) {
    const v1 = vertices2D[i1];
    const v2 = vertices2D[i2];
    ctx.moveTo(v1.x, v1.y);
    ctx.lineTo(v2.x, v2.y);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * 3Dワイヤーフレームで円（球）を描画
 */
export function drawWireframeCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
  color: string
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  
  // 球のワイヤーフレーム（複数の円で表現）
  const circles = 8; // 円の数
  for (let i = 0; i < circles; i++) {
    const angle = (i / circles) * Math.PI;
    const circleRadius = Math.sin(angle) * radius;
    const yOffset = Math.cos(angle) * radius;
    
    // 3D回転
    let rotated = rotateY3D(0, yOffset, 0, rotation);
    rotated = rotateZ3D(rotated.x, rotated.y, rotated.z, rotation * 0.5);
    const projected = project3D(rotated.x, rotated.y, rotated.z);
    
    ctx.beginPath();
    const segments = 16;
    for (let j = 0; j <= segments; j++) {
      const segmentAngle = (j / segments) * Math.PI * 2;
      const px = Math.cos(segmentAngle) * circleRadius;
      const pz = Math.sin(segmentAngle) * circleRadius;
      let pRotated = rotateY3D(px, yOffset, pz, rotation);
      pRotated = rotateZ3D(pRotated.x, pRotated.y, pRotated.z, rotation * 0.5);
      const pProjected = project3D(pRotated.x, pRotated.y, pRotated.z);
      if (j === 0) {
        ctx.moveTo(pProjected.x + x, pProjected.y + y);
      } else {
        ctx.lineTo(pProjected.x + x, pProjected.y + y);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * 3Dワイヤーフレームで三角形（三角錐）を描画
 */
export function drawWireframeTriangle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  
  // 三角錐の頂点
  const height = (size * Math.sqrt(3)) / 2;
  const vertices3D = [
    [0, -height * (2 / 3), 0], // 頂点
    [-size / 2, height / 3, -size / 3], // 底辺1
    [size / 2, height / 3, -size / 3], // 底辺2
    [0, height / 3, size * 0.4], // 底辺3
  ];

  // 回転と投影
  const vertices2D = vertices3D.map(v => {
    let [vx, vy, vz] = v;
    const rotated = rotateY3D(vx, vy, vz, rotation);
    const rotated2 = rotateZ3D(rotated.x, rotated.y, rotated.z, rotation * 0.5);
    const projected = project3D(rotated2.x, rotated2.y, rotated2.z);
    return { x: projected.x + x, y: projected.y + y };
  });

  // 辺を描画
  const edges = [
    [0, 1], [0, 2], [0, 3], // 頂点から底辺へ
    [1, 2], [2, 3], [3, 1], // 底辺
  ];

  ctx.beginPath();
  for (const [i1, i2] of edges) {
    const v1 = vertices2D[i1];
    const v2 = vertices2D[i2];
    ctx.moveTo(v1.x, v1.y);
    ctx.lineTo(v2.x, v2.y);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * 3Dワイヤーフレームで五角錐を描画（自機）
 */
export function drawWireframeCursor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  
  // 五角錐の頂点
  // 先端（頂点）- 上方向
  const apexY = -size / 2;
  // 底面（五角形）- 下方向
  const baseY = size / 2;
  const baseRadius = size * 0.4; // 底面の半径
  
  const vertices3D: number[][] = [
    // 頂点（先端）
    [0, apexY, 0],
    // 底面の五角形の5つの頂点
  ];
  
  // 底面の五角形の頂点を生成
  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5 - Math.PI / 2; // 最初の頂点を上に
    const vx = Math.cos(angle) * baseRadius;
    const vz = Math.sin(angle) * baseRadius;
    vertices3D.push([vx, baseY, vz]);
  }

  // 回転と投影（ドリル回転：先端から背後を中心軸として時計回り）
  // 先端（y=-size/2）から背後（y=size/2）を中心軸としてY軸中心に回転
  const vertices2D = vertices3D.map(v => {
    let [vx, vy, vz] = v;
    // Y軸中心の回転（時計回り、先端から背後を中心軸）
    const rotated = rotateY3D(vx, vy, vz, rotation);
    const projected = project3D(rotated.x, rotated.y, rotated.z);
    return { x: projected.x + x, y: projected.y + y };
  });

  // 辺を描画
  ctx.beginPath();
  
  // 頂点から各底面の頂点への辺（5本）
  for (let i = 1; i <= 5; i++) {
    ctx.moveTo(vertices2D[0].x, vertices2D[0].y);
    ctx.lineTo(vertices2D[i].x, vertices2D[i].y);
  }
  
  // 底面の五角形の辺（5本）
  for (let i = 1; i <= 5; i++) {
    const next = i === 5 ? 1 : i + 1;
    ctx.moveTo(vertices2D[i].x, vertices2D[i].y);
    ctx.lineTo(vertices2D[next].x, vertices2D[next].y);
  }
  
  ctx.stroke();
  ctx.restore();
}

/**
 * 正二十面体を3Dワイヤーフレームで描画
 */
export function drawWireframeIcosahedron(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string,
  vertices: Position[],
  edges: [number, number][]
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  
  // 頂点を3D座標に変換して回転・投影
  const projectedVertices = vertices.map(v => {
    // 2Dの頂点を3Dに拡張（z座標を追加）
    const z = (v.z || 0) * size;
    const vx = v.x * size;
    const vy = v.y * size;
    
    // 3D回転
    let rotated = rotateY3D(vx, vy, z, rotation);
    rotated = rotateX3D(rotated.x, rotated.y, rotated.z, rotation * 0.7);
    rotated = rotateZ3D(rotated.x, rotated.y, rotated.z, rotation * 0.3);
    
    // 投影
    const projected = project3D(rotated.x, rotated.y, rotated.z);
    return { x: projected.x + x, y: projected.y + y };
  });
  
  // 辺を描画
  ctx.beginPath();
  for (const [i1, i2] of edges) {
    if (i1 < projectedVertices.length && i2 < projectedVertices.length) {
      const v1 = projectedVertices[i1];
      const v2 = projectedVertices[i2];
      ctx.moveTo(v1.x, v1.y);
      ctx.lineTo(v2.x, v2.y);
    }
  }
  ctx.stroke();
  
  ctx.restore();
}

/**
 * 画面外判定
 */
export function isOutOfBounds(
  x: number,
  y: number,
  width: number,
  height: number
): boolean {
  return x < 0 || x > width || y < 0 || y > height;
}

/**
 * ランダムな数値を生成（min以上max未満）
 */
export function random(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

/**
 * ランダムな整数を生成（min以上max未満）
 */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min)) + min;
}

