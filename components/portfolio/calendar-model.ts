import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const rings = [-1.21, -1.04, -.87, -.7, .7, .87, 1.04, 1.21];
const paperWidth = 3.24;
const paperHeight = 2.38;
const tilt = .27;
const columns = 20;
const rows = 48;

type CalendarPose = { view: number; compact: number; turns: { turn: number }[] };

function texture(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return { ctx, map };
}

// Use the same dates, type and inks as the WebGL-free layout.
function printSheet(page: HTMLElement, compact: boolean) {
  const { ctx, map } = compact ? texture(648, 476) : texture(1296, 952);
  if (compact) ctx.scale(.5, .5);
  const style = getComputedStyle(page);
  const sans = style.getPropertyValue("--font-sans");
  const serif = style.getPropertyValue("--font-serif");
  const ink = style.getPropertyValue("--print");
  const [month, year] = page.dataset.date!.split("\n");
  ctx.beginPath();
  ctx.roundRect(0, 0, 1296, 952, 36);
  ctx.clip();
  ctx.fillStyle = "#fffdf5";
  ctx.fillRect(0, 0, 1296, 952);
  ctx.fillStyle = style.getPropertyValue("--stock");
  ctx.fillRect(0, 0, 1296, compact ? 952 : 326);
  // Repeat the fine engraved arcs from the matching work ticket.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 1296, 326);
  ctx.clip();
  ctx.strokeStyle = ink;
  ctx.globalAlpha = .16;
  ctx.lineWidth = 2;
  for (let i = 0; i < 28; i++) {
    ctx.beginPath();
    ctx.ellipse(855 + i * 2, 358, 24 + i * 12, 36 + i * 19, .52, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = ink;
  ctx.textBaseline = "middle";
  if (compact) {
    ctx.textAlign = "center";
    ctx.font = `650 300px ${sans}`;
    ctx.fillText(month.toUpperCase(), 648, 350);
    ctx.fillText(year, 648, 677);
  } else {
    ctx.font = `italic 194px ${serif}`;
    ctx.fillText(page.querySelector("em")!.textContent!, 84, 211);
    ctx.textAlign = "right";
    ctx.font = `500 93px ${sans}`;
    ctx.fillText(year, 1200, 220);
    ctx.textAlign = "center";
    const days = page.querySelectorAll<HTMLElement>(".calendar-grid span");
    const offset = Number(days[0].style.gridColumnStart) - 1;
    const weeks = Math.ceil((days.length + offset) / 7);
    ctx.font = `700 43px ${sans}`;
    page.querySelectorAll(".calendar-grid b").forEach((label, i) => {
      ctx.fillText(label.textContent!.toUpperCase(), 156 + i * 164, 407);
    });
    ctx.fillStyle = "#d8d8cc";
    ctx.fillRect(78, 452, 1140, 3);
    ctx.font = `600 65px ${sans}`;
    days.forEach((day, i) => {
      const column = (offset + i) % 7;
      const week = Math.floor((offset + i) / 7);
      ctx.fillStyle = column > 4 ? ink : "#242721";
      ctx.fillText(day.textContent!, 156 + column * 164, 466 + (week + .5) * 450 / weeks);
    });
  }
  const shade = ctx.createLinearGradient(0, 0, 1296, 952);
  shade.addColorStop(0, "#ffffff33");
  shade.addColorStop(.42, "#ffffff00");
  shade.addColorStop(1, "#49391d1c");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 1296, 952);
  for (const x of rings) {
    const cx = 648 + x * 400;
    const recess = ctx.createRadialGradient(cx, 53, 12, cx, 53, 40);
    recess.addColorStop(0, "#171b16");
    recess.addColorStop(.21, "#36372c");
    recess.addColorStop(.26, "#ffffffaa");
    recess.addColorStop(.34, "#26281838");
    recess.addColorStop(1, "#26281800");
    ctx.fillStyle = recess;
    ctx.beginPath();
    ctx.arc(cx, 53, 40, 0, Math.PI * 2);
    ctx.fill();
  }
  return map;
}

// A soft contact shadow follows the footprint even as the viewing angle changes.
function groundShadow() {
  const { ctx, map } = texture(512, 512);
  ctx.shadowOffsetX = 512;
  for (const [blur, opacity, x, y] of [[46, .22, 22, -12], [16, .24, 4, 0], [4, .28, 0, 0]]) {
    ctx.shadowBlur = blur;
    ctx.shadowColor = `rgba(31, 33, 19, ${opacity})`;
    ctx.fillRect(146 + x - 512, 204 + y, 220, 104);
  }
  return map;
}

// Integrate the tangent along each strip to keep the paper's length constant.
// The free corner leads the turn, then relaxes as the sheet falls behind the stand.
function bendSheet(geometry: THREE.PlaneGeometry, turn: number, depth: number) {
  const positions = geometry.attributes.position;
  const bend = Math.sin(Math.PI * turn);
  const angle = tilt + turn * (2 * Math.PI - 2 * tilt);
  const hinge = turn * Math.PI;
  // Anchor the punched row to the wire as the paper tangent rotates.
  const bindingAngle = angle - bend * 3.45 * .48;
  for (let x = 0; x <= columns; x++) {
    const across = x / columns;
    let y = 1.25 + .30 * Math.sin(hinge) + .125 * Math.cos(bindingAngle);
    let z = (.22 - depth) * Math.cos(hinge) - .125 * Math.sin(bindingAngle);
    for (let row = 0; row <= rows; row++) {
      positions.setXYZ(row * (columns + 1) + x, (across - .5) * paperWidth, y, z);
      const distance = (row + .5) / rows;
      const curl = bend * (3.45 * (distance - .48) + .62 * (across - .5) * distance);
      y -= Math.cos(angle + curl) * paperHeight / rows;
      z += Math.sin(angle + curl) * paperHeight / rows;
    }
  }
  positions.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}

export function createCalendar(canvas: HTMLCanvasElement, pages: HTMLElement[]) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2.65, 2.65, 2.65, -2.65, .1, 35);
  const resolution = window.innerWidth <= 700 ? 720 : 1024;
  renderer.setSize(resolution, resolution, false);
  camera.position.set(4.7, 3.2, 10);
  camera.lookAt(0, 0, 0);
  const studio = new RoomEnvironment();
  const generator = new THREE.PMREMGenerator(renderer);
  const reflections = generator.fromScene(studio, .025);
  studio.dispose();
  generator.dispose();
  scene.environment = reflections.texture;
  scene.environmentIntensity = .21;
  const light = new THREE.DirectionalLight(0xfffaf1, 1.54);
  light.position.set(-3, 6, 6);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.normalBias = .009;
  light.shadow.bias = -.00015;
  Object.assign(light.shadow.camera, { left: -3, right: 3, top: 4, bottom: -3 });
  light.shadow.camera.updateProjectionMatrix();
  const model = new THREE.Group();
  scene.add(model, light, new THREE.HemisphereLight(0xfffdf6, 0xe8e2cd, .55));

  function add(geometry: THREE.BufferGeometry, material: THREE.Material) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    model.add(mesh);
    return mesh;
  }
  const board = new THREE.MeshStandardMaterial({ color: 0x353e30, roughness: .53 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xc9c6b7, metalness: .96, roughness: .17, envMapIntensity: 1.55 });
  const edge = new THREE.MeshStandardMaterial({ color: 0xece9dd, roughness: .88 });
  const stamp = new THREE.MeshStandardMaterial({ color: 0xd2e799 });
  const panel = new RoundedBoxGeometry(3.43, 2.94, .085, 3, .04);
  for (const side of [-1, 1]) {
    const cover = add(panel, board);
    cover.rotation.x = -side * tilt;
    cover.position.set(0, -.015, side * .405);
  }
  const base = add(new RoundedBoxGeometry(3.43, .09, 1.65, 3, .04), board);
  base.position.y = -1.41;
  const block = new RoundedBoxGeometry(3.235, 2.375, .012, 2, .006);
  for (let i = 0; i < 7; i++) {
    const sheet = add(block, edge);
    sheet.rotation.x = -tilt;
    sheet.position.set(0, .22, .38 + i * .014);
  }
  const bar = new THREE.BoxGeometry(.038, .235, .009);
  for (let i = 0; i < 4; i++) {
    const arm = add(bar, stamp);
    arm.position.set(0, -1.225, .798);
    arm.rotation.set(-tilt, 0, i * Math.PI / 4);
  }
  const ring = new THREE.TorusGeometry(.235, .026, 14, 56);
  for (const x of rings) {
    const wire = add(ring, steel);
    wire.rotation.y = Math.PI / 2;
    wire.position.set(x, 1.325, 0);
  }

  const sheets = pages.map((page) => {
    const maps = [printSheet(page, false), printSheet(page, true)];
    const face = new THREE.MeshStandardMaterial({ map: maps[0], roughness: .93, alphaTest: .5 });
    // A trace of ink shows through the stock when the underside catches the light.
    const back = texture(324, 238);
    back.ctx.fillStyle = "#f5f2e6";
    back.ctx.beginPath();
    back.ctx.roundRect(0, 0, 324, 238, 9);
    back.ctx.clip();
    back.ctx.fillRect(0, 0, 324, 238);
    back.ctx.globalAlpha = .10;
    back.ctx.drawImage(maps[0].image, 0, 0, 324, 238);
    const reverse = new THREE.MeshStandardMaterial({
      map: back.map, side: THREE.BackSide, roughness: .95, alphaTest: .5,
    });
    const geometry = new THREE.PlaneGeometry(paperWidth, paperHeight, columns, rows);
    add(geometry, face);
    add(geometry, reverse);
    return { maps, back: back.map, face, geometry, lastTurn: -1 };
  });

  const shadow = groundShadow();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({
    map: shadow, transparent: true, depthWrite: false,
  }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.465;
  model.add(floor);

  return {
    draw(pose: CalendarPose) {
      let lift = 0;
      sheets.forEach((sheet, index) => {
        const { turn } = pose.turns[index];
        lift = Math.max(lift, Math.sin(turn * Math.PI));
        sheet.face.map = sheet.maps[pose.compact > .55 ? 1 : 0];
        if (turn === sheet.lastTurn) return;
        bendSheet(sheet.geometry, turn, index * .006);
        sheet.lastTurn = turn;
      });
      model.rotation.y = -.23 + pose.view * .48;
      // Leave room under the heading for the highest point of the paper arc.
      model.scale.setScalar(1 - .15 * lift);
      model.position.y = -.55 * lift;
      renderer.render(scene, camera);
    },
    dispose() {
      for (const sheet of sheets) {
        sheet.maps.forEach((map) => map.dispose());
        sheet.back.dispose();
      }
      const meshes = model.children.filter((child): child is THREE.Mesh<THREE.BufferGeometry, THREE.Material> => child instanceof THREE.Mesh);
      new Set(meshes.map((mesh) => mesh.geometry)).forEach((geometry) => geometry.dispose());
      new Set(meshes.map((mesh) => mesh.material)).forEach((material) => material.dispose());
      light.shadow.dispose();
      shadow.dispose();
      reflections.dispose();
      renderer.dispose();
    },
  };
}
