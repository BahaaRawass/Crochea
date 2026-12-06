import { ModelViewerElement } from "@google/model-viewer";
import { useEffect, useRef, useState, type CSSProperties } from "react";

// The decoder for the compressed 3D files is served by this site, not by a CDN.
// model-viewer reads this setting from window.ModelViewerElement each time a viewer starts.
const DRACO_LOCATION = "/draco/";
const globalSettings = window as unknown as { ModelViewerElement?: { dracoDecoderLocation?: string } };
globalSettings.ModelViewerElement = { ...globalSettings.ModelViewerElement, dracoDecoderLocation: DRACO_LOCATION };
ModelViewerElement.dracoDecoderLocation = DRACO_LOCATION;

const START_ORBIT = "-28deg 78deg auto";

/** Real size of the model in centimetres (width, height, depth). */
export type ModelSize = { width: number; height: number; depth: number };

type ModelViewerProps = {
  src: string;
  iosSrc?: string | null;
  poster?: string;
  alt: string;
  style?: CSSProperties;
  onSize?: (size: ModelSize) => void;
};

/** The 3D bag: drag to spin, pinch or scroll to zoom, plus Reset / Stop spinning / Full screen. */
export default function ModelViewer({ src, iosSrc, poster, alt, style, onSize }: ModelViewerProps) {
  const frame = useRef<HTMLDivElement>(null);
  const viewer = useRef<ModelViewerElement>(null);
  const [progress, setProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [spinning, setSpinning] = useState(true);
  const [fullScreen, setFullScreen] = useState(false);
  const onSizeRef = useRef(onSize);

  useEffect(() => {
    onSizeRef.current = onSize;
  });

  useEffect(() => {
    const element = viewer.current;
    if (!element) return;
    setLoaded(false);
    setFailed(false);
    setProgress(0);

    const handleProgress = (event: Event) => {
      const { totalProgress } = (event as CustomEvent<{ totalProgress: number }>).detail;
      setProgress(totalProgress);
    };
    const handleLoad = () => {
      setLoaded(true);
      const size = element.getDimensions();
      onSizeRef.current?.({
        width: Math.round(size.x * 100),
        height: Math.round(size.y * 100),
        depth: Math.round(size.z * 100),
      });
    };
    const handleError = () => setFailed(true);

    element.addEventListener("progress", handleProgress);
    element.addEventListener("load", handleLoad);
    element.addEventListener("error", handleError);
    return () => {
      element.removeEventListener("progress", handleProgress);
      element.removeEventListener("load", handleLoad);
      element.removeEventListener("error", handleError);
    };
  }, [src]);

  useEffect(() => {
    const handleChange = () => setFullScreen(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", handleChange);
    return () => document.removeEventListener("fullscreenchange", handleChange);
  }, []);

  function resetView() {
    const element = viewer.current;
    if (!element) return;
    element.cameraOrbit = START_ORBIT;
    element.fieldOfView = "auto";
    element.resetTurntableRotation(0);
    element.jumpCameraToGoal();
  }

  function toggleFullScreen() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    else frame.current?.requestFullscreen().catch(() => undefined);
  }

  return (
    <div className="ar-viewer" ref={frame} style={style}>
      <model-viewer
        ref={viewer}
        className="ar-viewer__model"
        src={src}
        ios-src={iosSrc ?? undefined}
        poster={poster}
        alt={alt}
        loading="eager"
        camera-controls
        auto-rotate={spinning}
        auto-rotate-delay={0}
        rotation-per-second="18deg"
        camera-orbit={START_ORBIT}
        min-camera-orbit="auto 15deg auto"
        max-camera-orbit="auto 100deg auto"
        interaction-prompt="none"
        shadow-intensity={1.1}
        shadow-softness={0.8}
        exposure={1.05}
        touch-action="pan-y"
      />

      <span className="ar-viewer__hint">✦ 3D view · drag to spin, pinch to zoom</span>

      {!loaded && !failed && (
        <div className="ar-viewer__loading" role="progressbar" aria-label="Loading the 3D model" aria-valuenow={Math.round(progress * 100)}>
          <span style={{ width: `${Math.max(progress, 0.05) * 100}%` }} />
        </div>
      )}
      {failed && <p className="ar-viewer__error">The 3D model could not load. Check your connection and refresh the page.</p>}

      <div className="ar-viewer__controls">
        <button type="button" onClick={resetView} disabled={!loaded}>
          ↺ Reset view
        </button>
        <button type="button" onClick={() => setSpinning((value) => !value)} aria-pressed={!spinning} disabled={!loaded}>
          {spinning ? "⏸ Stop spinning" : "▶ Spin again"}
        </button>
        <button type="button" onClick={toggleFullScreen}>
          {fullScreen ? "✕ Exit full screen" : "⛶ Full screen"}
        </button>
      </div>
    </div>
  );
}
