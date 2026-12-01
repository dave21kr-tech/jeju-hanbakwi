"use client";

// 공간 오디오: 맵의 soundSources 자리마다 소리를 놓고, 귀(AudioListener)는 카메라에 붙입니다.
// 하르방을 움직이거나 시점을 돌리면 가까운 쪽·향한 쪽 소리가 더 크게 들립니다(이어폰이면 좌우도 갈립니다).
// 소리 파일이 아직 없거나 깨져 있어도 화면은 그대로 두고 onStatus("missing") 만 알립니다.
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { Audio, AudioListener, AudioLoader, Group, PositionalAudio } from "three";
import type { GameMap } from "@/lib/hareubang/maps";

export type SoundStatus = "off" | "loading" | "playing" | "missing";

/** 어디에 있든 아주 작게 깔리는 바탕 소리 크기(완전한 정적을 피하려고). */
const BED_VOLUME = 0.12;
/** 이 거리(m)까지는 제 크기로 들리고 멀어질수록 작아집니다. */
const REF_DISTANCE = 6;

interface Props {
  map: GameMap;
  /** 브라우저는 사용자가 누르기 전에는 소리를 못 내게 막으므로, 단추를 누른 뒤에만 켭니다. */
  enabled: boolean;
  onStatus: (status: SoundStatus) => void;
}

export function SpatialSound({ map, enabled, onStatus }: Props) {
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    if (!enabled) {
      onStatus("off");
      return;
    }
    let cancelled = false;
    const listener = new AudioListener();
    camera.add(listener);
    const group = new Group();
    scene.add(group);
    const playing: (Audio | PositionalAudio)[] = [];
    onStatus("loading");
    void listener.context.resume();

    new AudioLoader().load(
      map.sound,
      (buffer) => {
        if (cancelled) return;
        const bed = new Audio(listener);
        bed.setBuffer(buffer);
        bed.setLoop(true);
        bed.setVolume(BED_VOLUME);
        bed.play();
        playing.push(bed);

        map.soundSources.forEach((src, i) => {
          const sound = new PositionalAudio(listener);
          sound.setBuffer(buffer);
          sound.setLoop(true);
          sound.setRefDistance(REF_DISTANCE);
          sound.setRolloffFactor(1.2);
          // 같은 소리가 여러 곳에서 동시에 나면 겹쳐 울리므로 시작 지점을 엇갈리게 합니다.
          sound.offset = (buffer.duration * i) / map.soundSources.length;
          sound.position.set(src.x, src.y ?? 1, src.z);
          group.add(sound);
          sound.play();
          playing.push(sound);
        });
        onStatus("playing");
      },
      undefined,
      () => {
        if (!cancelled) onStatus("missing");
      },
    );

    return () => {
      cancelled = true;
      for (const sound of playing) {
        if (sound.isPlaying) sound.stop();
        sound.disconnect();
      }
      scene.remove(group);
      camera.remove(listener);
    };
  }, [enabled, map, camera, scene, onStatus]);

  return null;
}
