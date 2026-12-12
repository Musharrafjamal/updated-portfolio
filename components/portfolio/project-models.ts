import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type Builder = (object: T.Group) => void;
const pi = Math.PI;

function finish(color: string, metalness = .12, roughness = .43) {
  return new T.MeshStandardMaterial({ color, metalness, roughness });
}

function mesh(object: T.Object3D, geometry: T.BufferGeometry, material: T.Material, x = 0, y = 0, z = 0) {
  const part = new T.Mesh(geometry, material);
  part.position.set(x, y, z);
  object.add(part);
  return part;
}

function box(object: T.Object3D, material: T.Material, width: number, height: number, depth: number,
  x = 0, y = 0, z = 0, radius = .06) {
  return mesh(object, new RoundedBoxGeometry(width, height, depth, 3, radius), material, x, y, z);
}

function disc(object: T.Object3D, material: T.Material, radius: number, depth: number,
  x = 0, y = 0, z = 0, sides = 48) {
  const part = mesh(object, new T.CylinderGeometry(radius, radius, depth, sides), material, x, y, z);
  part.rotation.x = pi / 2;
  return part;
}

function surface(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext("2d")!);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function plate(object: T.Object3D, width: number, height: number, x: number, y: number, z: number,
  paint: (ctx: CanvasRenderingContext2D) => void) {
  const map = surface(640, Math.round(640 * height / width), paint);
  return mesh(object, new T.PlaneGeometry(width, height),
    new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false }), x, y, z);
}

function paintText(c: CanvasRenderingContext2D, text: string, x: number, y: number, font: string, color: string) {
  c.font = font;
  c.fillStyle = color;
  c.fillText(text, x, y);
}

const revizer: Builder = (object) => {
  const ivory = finish("#eae5cf", .05);
  const edge = finish("#8e8571", .28);
  const dial = finish("#d56b35", .17, .35);
  const black = finish("#303831", .41, .35);
  box(object, edge, 1.63, 3.03, .50, 0, 0, 0, .22);
  box(object, ivory, 1.64, 3.04, .42, 0, .014, .065, .20);
  box(object, black, 1.31, .94, .078, 0, .53, .275, .09);
  plate(object, 1.11, .72, 0, .53, .318, (c) => {
    c.fillStyle = "#29372c";
    c.fillRect(0, 0, 640, 420);
    paintText(c, "VOICE PRACTICE", 43, 79, "600 43px monospace", "#e1e7d3");
    const waveform = [.14, .27, .21, .52, .66, .38, .77, .95, .4, .69, .45, .65, .28, .42, .2, .3, .12];
    c.fillStyle = "#e89a66";
    waveform.forEach((amplitude, index) => {
      const height = 172 * amplitude;
      c.beginPath();
      c.roundRect(43 + index * 33, 230 - height / 2, 13, height, 6);
      c.fill();
    });
    paintText(c, "ACTIVE RECALL", 43, 357, "38px monospace", "#aebfa5");
  });
  plate(object, 1.10, .19, -.023, 1.13, .28, (c) => paintText(c, "Revizer", 4, 90, "italic 102px Georgia", "#32362a"));
  disc(object, edge, .375, .06, 0, -.59, .292);
  disc(object, dial, .322, .105, 0, -.59, .35);
  disc(object, finish("#ffe8bb", .10), .052, .014, 0, -.59, .408);
  for (let i = 0; i < 11; i++) {
    const x = (i % 6 - 2.5) * .13 + (i > 5 ? .065 : 0);
    disc(object, black, .024, .013, x, i > 5 ? -1.19 : -1.07, .277, 16);
  }
  const wheel = disc(object, dial, .14, .12, .84, .91, -.033, 24);
  wheel.rotation.set(0, 0, pi / 2);
  box(object, black, .31, .14, .024, 0, -1.12, -.26, .027);
  box(object, edge, 1.11, 1.03, .038, 0, -.35, -.25, .10);
};

const greenloom: Builder = (object) => {
  const casing = finish("#647956", .25);
  const ceramic = finish("#cad5b9", .08);
  const dark = finish("#28392e", .21);
  box(object, casing, 2.92, .29, 1.58, 0, -.92, 0, .13);
  box(object, ceramic, 2.86, .10, 1.55, 0, -.73, 0, .05);
  box(object, dark, 1.72, .19, .66, -.26, -.51, -.23);
  const display = new T.Group();
  display.position.set(-.23, .40, -.15);
  display.rotation.x = -.19;
  object.add(display);
  box(display, casing, 2.24, 1.68, .30, 0, 0, 0, .13);
  box(display, dark, 2.17, 1.61, .09, 0, 0, .14, .10);
  plate(display, 1.98, 1.43, 0, 0, .189, (c) => {
    c.fillStyle = "#edf0dc";
    c.fillRect(0, 0, 640, 480);
    paintText(c, "GREENLOOM", 30, 60, "600 31px monospace", "#607250");
    paintText(c, "Audit trail", 30, 153, "italic 73px Georgia", "#283e30");
    ["Payout matched", "Fees reviewed", "Posting approved"].forEach((label, i) => {
      const y = 223 + 83 * i;
      c.strokeStyle = "#b5c0a7";
      c.beginPath();
      c.moveTo(30, y - 30);
      c.lineTo(610, y - 30);
      c.stroke();
      paintText(c, label, 30, y + 18, "33px sans-serif", "#354735");
      paintText(c, "✓", 554, y + 17, "bold 46px sans-serif", "#42694c");
    });
  });
  const stamp = new T.Group();
  stamp.position.set(1.04, -.48, .41);
  object.add(stamp);
  const brass = finish("#afaa63", .64, .37);
  mesh(stamp, new T.CylinderGeometry(.30, .32, .15, 48), brass, 0, -.12);
  mesh(stamp, new T.CylinderGeometry(.22, .26, .15, 48), casing, 0, .015);
  mesh(stamp, new T.SphereGeometry(.195, 24, 16), casing, 0, .15).scale.y = .67;
  for (let i = 0; i < 5; i++) box(display, dark, 1.24, .027, .016, 0, -.40 + i * .091, -.156, .006);
};

const snaplock: Builder = (object) => {
  const shell = finish("#667d8b", .67, .36);
  const brushed = finish("#a9bec8", .7, .33);
  const dark = finish("#27313a", .35);
  const ridge = finish("#83a0ad", .64);
  const amber = new T.MeshStandardMaterial({ color: "#efaa49", emissive: "#e09032", emissiveIntensity: .38 });
  box(object, dark, 2.49, 2.39, .75, 0, 0, 0, .20);
  for (const y of [-.99, -.58, -.17, .24, .65, 1.06]) {
    box(object, y === 1.06 ? brushed : shell, 2.96, .32, 1.04, 0, y, 0, .092);
  }
  box(object, dark, 2.52, 2.20, .12, 0, .01, .51, .1);
  box(object, finish("#394954", .23), 2.36, 1.99, .035, 0, .035, .575, .06);
  plate(object, 1.74, .46, 0, .31, .599, (c) => {
    paintText(c, "Snaplock", 0, 82, "600 96px sans-serif", "#e8edf0");
    paintText(c, "BACKUP DRIVE", 3, 157, "47px monospace", "#bacad3");
  });
  box(object, brushed, 1.57, .18, .045, .11, -.61, .603, .04);
  disc(object, amber, .065, .03, -.82, -.61, .609, 24);
  for (const x of [-1.02, 1.02]) for (const y of [-.79, .83]) {
    disc(object, ridge, .067, .039, x, y, .61, 12);
    box(object, dark, .073, .014, .02, x, y, .636, .003);
  }
  box(object, dark, .94, .35, .06, 0, -.57, -.53, .055);
  box(object, brushed, .61, .18, .06, 0, -.57, -.57, .027);
  box(object, dark, .41, .082, .065, 0, -.57, -.606, .015);
};

const mistribulao: Builder = (object) => {
  object.rotation.z = -.62;
  const chrome = finish("#c3ced0", .85, .24);
  const steel = finish("#7d8a8d", .79, .30);
  const rubber = finish("#2b3d4a", .15, .62);
  const grip = finish("#465864");
  const orange = finish("#ce6b3d", .22);
  box(object, chrome, .38, 2.40, .23, 0, -.17, 0, .10);
  box(object, steel, .67, .67, .26, 0, .90, 0, .13);
  disc(object, chrome, .53, .32, 0, 1.10);
  disc(object, steel, .41, .033, 0, 1.10, .174);
  disc(object, rubber, .343, .045, 0, 1.10, .193);
  const selector = box(object, orange, .26, .19, .095, .07, 1.10, .242, .048);
  selector.rotation.z = .64;
  disc(object, chrome, .14, .11, 0, 1.10, -.20);
  box(object, chrome, .158, .158, .20, 0, 1.10, -.29, .018);
  box(object, rubber, .65, 1.54, .42, 0, -1.12, 0, .16);
  box(object, orange, .60, .135, .43, 0, -.48, 0, .06);
  for (const z of [-.205, .205]) {
    for (let i = 0; i < 6; i++) box(object, grip, .45, .026, .055, 0, -1.26 - .08 * i, z, .012);
  }
  const mark = plate(object, 1.02, .17, 0, -.96, .216,
    (c) => paintText(c, "MISTRIBULAO", 10, 85, "600 78px sans-serif", "#e7e7da"));
  mark.rotation.z = pi / 2;
};

const millet: Builder = (object) => {
  // Loft a flexible pouch between rounded horizontal sections.
  const sections = [
    [-1.53, .82, .18], [-1.42, .99, .37], [-1.13, 1.03, .47],
    [-.55, .98, .43], [.03, .91, .36], [.65, .89, .29],
    [1.16, .92, .17], [1.45, .91, .065], [1.53, .91, .052],
  ];
  const vertices: number[] = [], indices: number[] = [];
  const steps = 48;
  sections.forEach(([y, halfWidth, depth], ring) => {
    for (let i = 0; i < steps; i++) {
      const theta = i / steps * 2 * pi;
      const x = Math.cos(theta), z = Math.sin(theta);
      vertices.push(halfWidth * Math.sign(x) * Math.abs(x) ** .58, y,
        depth * Math.sign(z) * Math.abs(z) ** .66);
      if (ring > 0) {
        const a = (ring - 1) * steps + i;
        const b = (ring - 1) * steps + (i + 1) % steps;
        indices.push(a, a + steps, b, b, a + steps, b + steps);
      }
    }
  });
  for (let i = 1; i < steps - 1; i++) {
    const top = (sections.length - 1) * steps;
    indices.push(0, i, i + 1, top, top + i + 1, top + i);
  }
  const shape = new T.BufferGeometry();
  shape.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  shape.setIndex(indices);
  shape.computeVertexNormals();
  mesh(object, shape, finish("#c19d65", .03, .74));
  box(object, finish("#ac8955", .02, .8), 1.83, .13, .13, 0, 1.45, 0, .025);
  box(object, finish("#d2b57f", .03, .72), 1.78, .034, .15, 0, 1.37, 0, .014);
  const label = plate(object, 1.38, 1.63, 0, .30, .343, (c) => {
    c.fillStyle = "#e2e7c7";
    c.beginPath();
    c.roundRect(0, 0, 640, 753, [16, 16, 105, 105]);
    c.fill();
    paintText(c, "Millet Fresh", 58, 151, "italic 92px Georgia", "#394629");
    paintText(c, "Field", 58, 244, "italic 92px Georgia", "#394629");
    c.fillStyle = "#66794d";
    c.fillRect(57, 283, 525, 3);
    paintText(c, "WHOLE MILLETS", 59, 350, "600 42px monospace", "#485535");
    c.save();
    c.beginPath();
    c.ellipse(320, 534, 201, 127, 0, 0, 2 * pi);
    c.clip();
    c.fillStyle = "#8d6336";
    c.fillRect(108, 400, 423, 294);
    let seed = 71;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 1550; i++) {
      const x = 107 + random() * 425, y = 396 + random() * 278;
      c.fillStyle = ["#d4ad61", "#b98b45", "#ebcb7e", "#d8b066", "#a77a3b"][i % 5];
      c.beginPath();
      c.ellipse(x, y, 3 + random() * 5, 3 + random() * 3, random() * pi, 0, 2 * pi);
      c.fill();
    }
    c.restore();
  });
  label.rotation.x = -.132;
  const back = plate(object, .86, .55, 0, .34, -.345, (c) => {
    c.fillStyle = "#e8d9a9";
    c.fillRect(0, 0, 640, 410);
    paintText(c, "Millet Fresh Field", 42, 122, "italic 71px Georgia", "#5e4b30");
    c.fillStyle = "#5c4730";
    for (let i = 0; i < 51; i++) {
      c.fillRect(88 + i * 9, 200, 2 + (i * 13 % 6), 111);
    }
  });
  back.rotation.set(.132, pi, 0);
};

const models: Record<string, Builder> = { revizer, greenloom, snaplock, mistribulao, millet };

export function createProjectModel(canvas: HTMLCanvasElement, slug: string) {
  const build = models[slug];
  if (!build) throw new Error("No model for this project");
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearAlpha(0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.31;

  const scene = new T.Scene();
  const studio = new RoomEnvironment();
  const generator = new T.PMREMGenerator(renderer);
  const environment = generator.fromScene(studio, .04);
  studio.dispose();
  generator.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = .75;
  scene.add(new T.HemisphereLight("#fff5e2", "#798587", 1.7));
  const key = new T.DirectionalLight("#fff4db", 2.4);
  key.position.set(-3, 5, 4);
  scene.add(key);

  const orbit = new T.Group();
  const object = new T.Group();
  orbit.add(object);
  scene.add(orbit);
  build(object);
  const bounds = new T.Box3().setFromObject(object);
  const center = bounds.getCenter(new T.Vector3());
  const size = bounds.getSize(new T.Vector3());
  const scale = 3.25 / Math.max(size.x, size.y, size.z);
  object.scale.multiplyScalar(scale);
  object.position.copy(center).multiplyScalar(-scale);
  const shadow = surface(128, 128, (c) => {
    const shade = c.createRadialGradient(64, 64, 8, 64, 64, 61);
    shade.addColorStop(0, "#262e245f");
    shade.addColorStop(.5, "#262e2435");
    shade.addColorStop(1, "#262e2400");
    c.fillStyle = shade;
    c.fillRect(0, 0, 128, 128);
  });
  const floor = mesh(scene, new T.PlaneGeometry(4.15, 2.52),
    new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false }), 0, -size.y * scale / 2 - .08);
  floor.rotation.x = -pi / 2;
  const camera = new T.OrthographicCamera(-2.4, 2.4, 2.4, -2.4, .1, 40);
  camera.position.set(0, 2.3, 8);
  camera.lookAt(0, -.13, 0);

  return {
    resize(width: number, height: number) {
      const aspect = width / height;
      const span = Math.max(2.14, 2.15 / aspect);
      camera.left = -span * aspect;
      camera.right = span * aspect;
      camera.top = span;
      camera.bottom = -span;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    },
    draw(yaw: number, pitch: number) {
      orbit.rotation.set(pitch, yaw, 0, "YXZ");
      renderer.render(scene, camera);
    },
    dispose() {
      const materials = new Set<T.MeshBasicMaterial | T.MeshStandardMaterial>();
      scene.traverse((node) => {
        if (!(node instanceof T.Mesh)) return;
        node.geometry.dispose();
        materials.add(node.material);
      });
      materials.forEach((material) => {
        material.map?.dispose();
        material.dispose();
      });
      environment.dispose();
      renderer.forceContextLoss();
      renderer.dispose();
    },
  };
}
