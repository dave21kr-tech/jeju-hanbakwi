"use client";

// 머리 위 이름표. 글자를 작은 그림(canvas)에 써서 늘 카메라를 보는 판(sprite)에 붙입니다.
// HTML 을 3D 위에 겹치는 방식보다 가볍고, 사람이 많아져도 화면 요소가 늘지 않습니다.
import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";

const FONT = '600 40px "Pretendard Variable", Pretendard, system-ui, sans-serif';
const HEIGHT = 64;
/** 이름표 세로 크기(m) */
const WORLD_HEIGHT = 0.32;

function drawTag(text: string): { texture: CanvasTexture; aspect: number } {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  ctx.font = FONT;
  const width = Math.ceil(ctx.measureText(text).width) + 40;
  canvas.width = width;
  canvas.height = HEIGHT;
  // 크기를 바꾸면 글꼴 설정이 지워지므로 다시 적습니다.
  ctx.font = FONT;
  ctx.fillStyle = "rgba(31, 36, 48, 0.72)"; // globals.css 의 ink 색(반투명)
  ctx.beginPath();
  ctx.roundRect(0, 0, width, HEIGHT, HEIGHT / 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, width / 2, HEIGHT / 2 + 2);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return { texture, aspect: width / HEIGHT };
}

export function NameTag({ text, y }: { text: string; y: number }) {
  const { texture, aspect } = useMemo(() => drawTag(text), [text]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <sprite position-y={y} scale={[WORLD_HEIGHT * aspect, WORLD_HEIGHT, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  );
}
