// Coordinates in the original 360px workshop tile. The forearm and fingers
// are one sprite; only the brush can pivot independently at the pinch point.
export const elbow = { x: 105, y: 267 };
const pinch = { x: 153, y: 239 };
export const brushLength = 31;

// Seconds, forearm rotation, brush angle (degrees), contact until next key.
// The angles are choreographed together: dip, stem, two petals, inspection.
const keys = [
  [0, -14, 35, false],
  [1.12, 39.5, 110, false],
  [1.48, 40.5, 114, false],
  [2.4, 13, 80, true],
  [3.95, -3, 38, false],
  [4.32, -8, 44, false],
  [4.91, 0, 70, true],
  [5.82, -11, 57, false],
  [6.13, -9, 48, false],
  [6.76, 6, 52, true],
  [7.54, 8, 39, false],
  [8.52, -23, 27, false],
  [9.78, -21, 29, false],
  [11, -14, 35, false],
] as const;

export const paintingPeriod = keys[keys.length - 1][0];

export function minakariPose(time: number) {
  const t = time % paintingPeriod;
  let i = 0;
  while (keys[i + 1][0] <= t) i++;
  const [start, arm0, brush0, painting] = keys[i];
  const [end, arm1, brush1] = keys[i + 1];
  const u = (t - start) / (end - start);
  const fraction = u * u * (3 - 2 * u);
  const arm = (arm0 + (arm1 - arm0) * fraction) * Math.PI / 180;
  const brush = (brush0 + (brush1 - brush0) * fraction) * Math.PI / 180;

  const dx = pinch.x - elbow.x;
  const dy = pinch.y - elbow.y;
  const gripX = elbow.x + dx * Math.cos(arm) - dy * Math.sin(arm);
  const gripY = elbow.y + dx * Math.sin(arm) + dy * Math.cos(arm);
  return {
    arm, brush, gripX, gripY, painting,
    tipX: gripX + brushLength * Math.cos(brush),
    tipY: gripY + brushLength * Math.sin(brush),
  };
}
