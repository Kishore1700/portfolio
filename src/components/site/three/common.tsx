"use client";

import { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";

/**
 * Keeps the subject in frame at any canvas shape: when the canvas is narrower
 * than `refAspect`, the camera backs off along its own direction.
 */
export function FitCamera({ base, refAspect, target = [0, 0, 0] }: { base: [number, number, number]; refAspect: number; target?: [number, number, number] }) {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const k = Math.max(1, refAspect / aspect);
    camera.position.set(target[0] + (base[0] - target[0]) * k, target[1] + (base[1] - target[1]) * k, target[2] + (base[2] - target[2]) * k);
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height, refAspect, base, target]);
  return null;
}
