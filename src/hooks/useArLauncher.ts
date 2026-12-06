import { useEffect, useRef, useState } from "react";
import { detectArMethod, openQuickLook, sceneViewerLink, type ArMethod } from "../components/ar/arSupport";
import { prepareWebXR, startWebXR, type WebXRControls } from "../components/ar/startWebXR";

type Model = { name: string; modelUrl: string; iosModelUrl: string | null };

/** What the "View in your room" button does on this device, and the AR session state. */
export function useArLauncher(model: Model | null) {
  const [method, setMethod] = useState<ArMethod | null>(null);
  const [message, setMessage] = useState(() =>
    window.location.hash === "#ar-unavailable" ? "Google's AR app isn't available on this phone." : "",
  );
  const [active, setActive] = useState(false);
  const [hint, setHint] = useState("");
  const overlay = useRef<HTMLDivElement>(null);
  const controls = useRef<WebXRControls | null>(null);
  const modelUrl = model?.modelUrl ?? null;
  const hasIosModel = Boolean(model?.iosModelUrl);

  useEffect(() => {
    let ignore = false;
    detectArMethod(hasIosModel).then((found) => {
      if (!ignore) setMethod(found);
    });
    return () => {
      ignore = true;
    };
  }, [hasIosModel]);

  // On phones that run AR in Chrome, get the bag ready before the tap.
  useEffect(() => {
    if (method === "webxr" && modelUrl) prepareWebXR(modelUrl).catch(() => undefined);
  }, [method, modelUrl]);

  // Leave AR if the page closes while it runs.
  useEffect(() => () => controls.current?.end(), []);

  async function start() {
    if (!model || active) return;
    setMessage("");

    if (method === "quick-look" && model.iosModelUrl) {
      openQuickLook(model.iosModelUrl);
      return;
    }
    if (method === "scene-viewer") {
      window.location.href = sceneViewerLink(model.modelUrl, model.name);
      return;
    }
    if (method !== "webxr" || !overlay.current) {
      setMessage("AR needs a phone. Scan the QR code with your phone's camera to open this page there.");
      document.querySelector(".ar-qr")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setActive(true);
    setHint("Opening the camera…");
    try {
      controls.current = await startWebXR({
        modelUrl: model.modelUrl,
        overlay: overlay.current,
        onHint: setHint,
        onEnd: () => {
          controls.current = null;
          setActive(false);
        },
      });
    } catch (error) {
      setActive(false);
      const reason = error instanceof Error ? error.message : String(error);
      setMessage(`AR could not start in Chrome (${reason}). Try "Open Google's AR app" below.`);
    }
  }

  return {
    Method: method,
    Message: message,
    Active: active,
    Hint: hint,
    overlay,
    start,
    rotate: () => controls.current?.rotate(),
    stop: () => controls.current?.end(),
    sceneViewerHref: model ? sceneViewerLink(model.modelUrl, model.name) : undefined,
  };
}
