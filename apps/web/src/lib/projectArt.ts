// Each object occupies one 768 × 512 quadrant of the shared sheet.
export const projectArt: Record<string, { left: number; top: number; style: string }> = {
  inlark: { left: 0, top: 0, style: "width: 87%; translate: -1% -1.7%" },
  blinkdisk: { left: 768, top: 0, style: "width: 84%; translate: 1.4% -1%" },
  authfill: { left: 0, top: 512, style: "width: 94%; translate: 1% -4.8%" },
  otark: { left: 768, top: 512, style: "width: 84%; translate: 0 2.4%" },
};
