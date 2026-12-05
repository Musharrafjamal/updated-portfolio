import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { experience } from "@/lib/experience";
import { badgePortraits, photoRatio } from "./badge-portraits";

const paper = ["#dbe9aa", "#ffcf98", "#b8dbe3"];
const pi = Math.PI;
type Fonts = { sans: string; serif: string };
type Pose = { step: number; view: number; compact: number };

function print(w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const surface = document.createElement("canvas");
  surface.width = w;
  surface.height = h;
  paint(surface.getContext("2d")!);
  const map = new T.CanvasTexture(surface);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function mesh(parent: T.Object3D, shape: T.BufferGeometry, finish: T.Material, x = 0, y = 0, z = 0) {
  const part = new T.Mesh(shape, finish);
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

function metal(color: string, roughness = .26) {
  return new T.MeshStandardMaterial({ color, metalness: .84, roughness });
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(-size / 2, -size / 13, size, size / 6.5);
    ctx.rotate(pi / 4);
  }
  ctx.restore();
}

function printPortrait(
  c: CanvasRenderingContext2D, portrait: HTMLImageElement, id: keyof typeof badgePortraits,
  left: number, top: number, width: number,
) {
  const { x, y, width: crop, faceY, contrast, lift } = badgePortraits[id];
  c.save();
  c.beginPath();
  c.roundRect(left, top, width, width / photoRatio, 22);
  c.clip();
  c.imageSmoothingQuality = "high";
  c.filter = `grayscale(1) contrast(${contrast})`;
  c.drawImage(portrait, x, y, crop, crop / photoRatio, left, top, width, width / photoRatio);
  // Dodge the face and gently hold back bright backgrounds on the printed copy.
  c.filter = "none";
  const cx = left + width * .49;
  const cy = top + width * faceY / photoRatio;
  const light = c.createRadialGradient(cx, cy, width * .09, cx, cy, width * .69);
  light.addColorStop(0, `rgba(255,255,255,${lift})`);
  light.addColorStop(.4, "#ffffff00");
  light.addColorStop(1, "#15151570");
  c.globalCompositeOperation = "soft-light";
  c.fillStyle = light;
  c.fillRect(left, top, width, width / photoRatio);
  c.restore();
}

// Widely spaced, parallel contours stay soft as the badge turns edge-on.
function printContours(c: CanvasRenderingContext2D, index: number) {
  c.save();
  c.beginPath();
  c.rect(490, 210, 410, 570);
  c.clip();
  const wash = c.createRadialGradient(865, 650, 30, 865, 650, 440);
  wash.addColorStop(0, "#ffffff42");
  wash.addColorStop(.6, "#ffffff12");
  wash.addColorStop(1, "#ffffff00");
  c.fillStyle = wash;
  c.fillRect(490, 210, 410, 570);

  const ink = c.createLinearGradient(570, 285, 850, 770);
  ink.addColorStop(0, "#26302100");
  ink.addColorStop(.55, "#26302138");
  ink.addColorStop(1, "#26302120");
  c.strokeStyle = ink;
  c.lineWidth = 3.5;
  for (let i = 0; i < 18; i++) {
    c.beginPath();
    c.ellipse(936, 720 - index * 44, 84 + i * 26, 132 + i * 32, .48 - index * .4, 0, 2 * pi);
    c.stroke();
  }
  c.restore();
}

function badgePrint(index: number, portrait: HTMLImageElement, { sans, serif }: Fonts, compact = false) {
  const job = experience[index];
  return print(compact ? 450 : 900, compact ? 600 : 1200, (c) => {
    if (compact) c.scale(.5, .5);
    c.beginPath();
    c.roundRect(0, 0, 900, 1200, 33);
    c.clip();
    c.fillStyle = "#fcfbf3";
    c.fillRect(0, 0, 900, 1200);
    c.fillStyle = paper[index];
    c.fillRect(0, 0, 900, 780);
    if (compact) {
      printPortrait(c, portrait, job.id, 58, 147, 784);
      c.fillStyle = "#1a2119";
      star(c, 450, 1080, 145);
      return;
    }
    printContours(c, index);
    c.fillStyle = "#1a2119";
    c.font = `italic 134px ${serif}`;
    c.fillText(job.company, 50, 194, 690);
    const foil = c.createLinearGradient(750, 100, 842, 192);
    foil.addColorStop(0, "#182017");
    foil.addColorStop(.45, "#59634c");
    foil.addColorStop(.53, "#dbe0bc");
    foil.addColorStop(.62, "#464e39");
    foil.addColorStop(1, "#171d15");
    c.fillStyle = foil;
    star(c, 796, 146, 97);
    printPortrait(c, portrait, job.id, 46, 244, 472);
    c.strokeStyle = "#fffdf4cc";
    c.lineWidth = 4;
    c.beginPath();
    c.roundRect(46, 244, 472, 504, 22);
    c.stroke();
    c.fillStyle = "#1a2119";
    c.font = `600 75px ${sans}`;
    c.fillText("Musharraf Jamal", 47, 891);
    c.font = `500 43px ${sans}`;
    c.fillText(job.role, 50, 959);
    c.fillRect(50, 1019, 800, 2);
    let x = 51;
    for (let i = 0; x < 395; i++) {
      const width = [3, 8, 4, 12, 3, 5, 9][(i + index) % 7];
      c.fillRect(x, 1070, width, 67);
      x += width + (i % 3 === 0 ? 8 : 4);
    }
    c.textAlign = "right";
    c.font = `650 35px ${sans}`;
    c.fillText(job.period.toUpperCase(), 850, 1116, 410);
  });
}

function buildBadge(scene: T.Scene, fonts: Fonts, photos: HTMLImageElement[], maps: T.Texture[]) {
  const prints = photos.map((photo, i) => badgePrint(i, photo, fonts));
  const smallPrints = photos.map((photo, i) => badgePrint(i, photo, fonts, true));
  const weave = print(240, 640, (c) => {
    c.fillStyle = "#343a29";
    c.fillRect(0, 0, 240, 640);
    for (let y = 0; y < 640; y += 6) {
      c.fillStyle = "#ffffff22";
      c.fillRect(0, y, 240, 2);
      c.fillStyle = "#00000044";
      c.fillRect(0, y + 3, 240, 2);
    }
    c.fillStyle = "#dce8a7";
    for (const y of [125, 445]) star(c, 120, y, 103);
    for (let y = 0; y < 640; y += 25) {
      c.fillRect(15, y, 3, 14);
      c.fillRect(222, y, 3, 14);
    }
  });
  maps.push(...prints, ...smallPrints, weave);
  const silver = metal("#d3d2c5", .19);
  const pivot = new T.Group();
  scene.add(pivot);
  const card = new T.Group();
  pivot.add(card);
  const shell = new T.MeshPhysicalMaterial({ color: "#d3d3c6", metalness: .28, roughness: .24, clearcoat: .85 });
  mesh(card, new RoundedBoxGeometry(2.61, 3.46, .18, 5, .089), shell, 0, -2.19);
  const ink = new T.MeshPhysicalMaterial({ map: prints[0], alphaTest: .5, clearcoat: .55, clearcoatRoughness: .27, roughness: .56 });
  for (const side of [-1, 1]) {
    const face = mesh(card, new T.PlaneGeometry(2.53, 3.38), ink, 0, -2.19, side * .091);
    face.rotation.y = side === 1 ? 0 : pi;
    mesh(card, new RoundedBoxGeometry(.5, .108, .026, 3, .013), metal("#181c15"), 0, -.605, side * .098);
    mesh(card, new RoundedBoxGeometry(.28, .44, .065, 4, .032), silver, 0, -.43, side * .12);
    mesh(card, new T.TorusGeometry(.055, .009, 8, 32), metal("#484c42"), 0, -.366, side * .154);
    mesh(card, new T.SphereGeometry(.048, 24, 16), silver, 0, -.366, side * .154);
    for (let j = 0; j < 3; j++) {
      mesh(card, new T.BoxGeometry(.19, .008, .008), silver, 0, -.53 - j * .024, side * .154);
    }
  }
  mesh(card, new T.TorusGeometry(.145, .034, 16, 48), silver, 0, -.124);
  mesh(pivot, new RoundedBoxGeometry(.43, .18, .19, 4, .038), silver, 0, .048);
  const cloth = new T.MeshStandardMaterial({ map: weave, roughness: .93 });
  for (const side of [-1, 1]) {
    const band = mesh(pivot, new RoundedBoxGeometry(.39, 1.45, .044, 2, .02), cloth,
      side * .238, .805, side * .035);
    band.rotation.set(.04 * side, .24 * side, -.34 * side);
  }
  return ({ step, view, compact }: Pose) => {
    const swing = Math.sin(step * pi);
    // The strap leads the turn. The card trails it and swings back as it settles.
    const recoil = Math.sin(step * 2 * pi);
    pivot.rotation.z = -.095 * Math.cos(step * pi) + .105 * recoil + (view - .5) * .12;
    card.rotation.set(.055 + .15 * swing, step * pi - .34 + .42 * view - .09 * recoil, -.065 * swing);
    // Change the print while the thin edge faces the viewer.
    const faces = compact > .55 ? smallPrints : prints;
    ink.map = faces[Math.round(card.rotation.y / pi)];
    pivot.scale.setScalar(.92);
    pivot.position.y = 1.7 - .08 * compact;
  };
}

export function createBadge(canvas: HTMLCanvasElement, page: HTMLElement, photos: HTMLImageElement[]) {
  const style = getComputedStyle(page);
  const fonts = { sans: style.getPropertyValue("--font-sans"), serif: style.getPropertyValue("--font-serif") };
  const maps: T.Texture[] = [];
  const scene = new T.Scene();
  const update = buildBadge(scene, fonts, photos, maps);
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const size = window.innerWidth <= 700 ? 720 : 1024;
  renderer.setSize(size, size, false);
  const camera = new T.OrthographicCamera(-2.65, 2.65, 2.65, -2.65, .1, 30);
  camera.position.z = 9;
  const room = new RoomEnvironment();
  const generator = new T.PMREMGenerator(renderer);
  const studio = generator.fromScene(room, .02);
  generator.dispose();
  room.dispose();
  scene.environment = studio.texture;
  scene.environmentIntensity = .32;
  const key = new T.DirectionalLight(0xfff7ea, 1.32);
  key.position.set(-4, 6, 8);
  scene.add(key, new T.HemisphereLight(0xfffdf8, 0xe2dfcd, .44));
  return {
    draw(pose: Pose) {
      update(pose);
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((part) => {
        if (part instanceof T.Mesh) {
          part.geometry.dispose();
          part.material.dispose();
        }
      });
      maps.forEach((map) => map.dispose());
      studio.dispose();
      renderer.dispose();
    },
  };
}
