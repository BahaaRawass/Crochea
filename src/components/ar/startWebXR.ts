/*
 * "View in your room" inside Chrome (WebXR): the camera opens, a pink ring
 * follows the table under the phone, and a tap places the bag there at its
 * real size. three.js is only downloaded when this runs.
 */

export type WebXRControls = {
  /** Turn the bag by 45°. */
  rotate: () => void;
  /** Leave AR. */
  end: () => void;
};

type Options = {
  modelUrl: string;
  /** Element shown on top of the camera (hint text and buttons). */
  overlay: HTMLElement;
  onHint: (text: string) => void;
  onEnd: () => void;
};

const HINT_SEARCH = "Move your phone slowly over a table…";
const HINT_TAP = "Tap the screen to place the bag";
const HINT_PLACED = "Tap again to move it · Turn to rotate it";
const HINT_NO_SURFACE = "Table detection isn't available on this phone, so the bag is about 1 m in front of you";

/** Ask for the best AR setup first, then simpler ones if the phone refuses. */
async function requestSession(overlay: HTMLElement) {
  const xr = navigator.xr;
  if (!xr) throw new Error("this browser has no AR support");
  const setups: XRSessionInit[] = [
    { requiredFeatures: ["hit-test"], optionalFeatures: ["dom-overlay"], domOverlay: { root: overlay } },
    { requiredFeatures: ["hit-test"] },
    { optionalFeatures: ["hit-test", "dom-overlay"], domOverlay: { root: overlay } },
    {},
  ];
  let lastError: unknown = null;
  for (const setup of setups) {
    try {
      return await xr.requestSession("immersive-ar", setup);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("the phone refused to start AR");
}

const prepared = new Map<string, ReturnType<typeof loadModel>>();

async function loadModel(modelUrl: string) {
  const [THREE, { GLTFLoader }, { DRACOLoader }] = await Promise.all([
    import("three"),
    import("three/examples/jsm/loaders/GLTFLoader.js"),
    import("three/examples/jsm/loaders/DRACOLoader.js"),
  ]);
  const draco = new DRACOLoader().setDecoderPath("/draco/");
  const gltf = await new GLTFLoader().setDRACOLoader(draco).loadAsync(modelUrl);
  draco.dispose();
  return { THREE, model: gltf.scene };
}

/**
 * Get the bag ready before the tap: Chrome only starts AR a few seconds after
 * a tap, so nothing slow may happen between the tap and the request.
 */
export function prepareWebXR(modelUrl: string) {
  let request = prepared.get(modelUrl);
  if (!request) {
    request = loadModel(modelUrl);
    request.catch(() => prepared.delete(modelUrl));
    prepared.set(modelUrl, request);
  }
  return request;
}

export async function startWebXR({ modelUrl, overlay, onHint, onEnd }: Options): Promise<WebXRControls> {
  const { THREE, model } = await prepareWebXR(modelUrl);
  const session = await requestSession(overlay);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.xr.enabled = true;
  renderer.xr.setReferenceSpaceType("local");
  renderer.domElement.className = "ar-xr-canvas";
  document.body.appendChild(renderer.domElement);
  await renderer.xr.setSession(session);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xbbbbbb, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(0.5, 1, 0.4);
  scene.add(sun);

  // Pink ring that sits on the surface the phone points at.
  const reticle = new THREE.Mesh(
    new THREE.RingGeometry(0.08, 0.1, 40).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xff8fa6 }),
  );
  reticle.matrixAutoUpdate = false;
  reticle.visible = false;
  scene.add(reticle);

  const placed = new THREE.Group();
  placed.add(model.clone(), softShadow(THREE));
  placed.visible = false;
  scene.add(placed);

  let hitSource: XRHitTestSource | null = null;
  try {
    const viewerSpace = await session.requestReferenceSpace("viewer");
    hitSource = (await session.requestHitTestSource?.({ space: viewerSpace })) ?? null;
  } catch {
    hitSource = null;
  }

  let hint = "";
  const setHint = (text: string) => {
    if (text !== hint) onHint((hint = text));
  };

  if (hitSource) {
    setHint(HINT_SEARCH);
  } else {
    placed.position.set(0, -0.6, -1);
    placed.visible = true;
    setHint(HINT_NO_SURFACE);
  }

  session.addEventListener("select", () => {
    if (!hitSource || !reticle.visible) return;
    placed.position.setFromMatrixPosition(reticle.matrix);
    placed.visible = true;
    setHint(HINT_PLACED);
  });

  // Taps on the overlay buttons are not placements.
  const ignoreButtonTaps = (event: Event) => {
    if (event.target instanceof Element && event.target.closest("button")) event.preventDefault();
  };
  overlay.addEventListener("beforexrselect", ignoreButtonTaps);

  session.addEventListener("end", () => {
    overlay.removeEventListener("beforexrselect", ignoreButtonTaps);
    hitSource?.cancel();
    renderer.setAnimationLoop(null);
    renderer.domElement.remove();
    renderer.dispose();
    scene.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.geometry.dispose();
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        materials.forEach((material) => material.dispose());
      }
    });
    onEnd();
  });

  renderer.setAnimationLoop((_time, frame) => {
    if (frame && hitSource) {
      const hits = frame.getHitTestResults(hitSource);
      const referenceSpace = renderer.xr.getReferenceSpace();
      const pose = hits.length > 0 && referenceSpace ? hits[0].getPose(referenceSpace) : undefined;
      reticle.visible = Boolean(pose);
      if (pose) reticle.matrix.fromArray(pose.transform.matrix);
      if (!placed.visible) setHint(pose ? HINT_TAP : HINT_SEARCH);
    }
    renderer.render(scene, camera);
  });

  return {
    rotate: () => {
      placed.rotation.y += Math.PI / 4;
    },
    end: () => {
      session.end().catch(() => undefined);
    },
  };
}

/** A soft round shadow under the bag so it looks like it stands on the table. */
function softShadow(THREE: typeof import("three")) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(0,0,0,0.45)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
  }
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.24),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  return shadow;
}
