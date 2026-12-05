import greenloom from "@/public/images/musharraf-greenloom.webp";
import station from "@/public/images/musharraf-station.webp";
import blue from "@/public/images/musharraf-blue.webp";

// Frame each original in source pixels. The printed card and WebGL share this crop.
export const badgePortraits = {
  greenloom: { photo: greenloom, x: 0, y: 0, width: 1024, faceY: .42, contrast: 1.03, lift: .04 },
  "code-query": { photo: station, x: 366, y: 145, width: 390, faceY: .39, contrast: 1.12, lift: .22 },
  ghosting: { photo: blue, x: 0, y: 0, width: 864, faceY: .43, contrast: 1.13, lift: .04 },
};

export const photoRatio = 472 / 504;
