"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";

type Model3DViewerProps = {
  modelUrl: string | null;
  className?: string;
};

type ViewerStatus = "idle" | "loading" | "ready" | "error";

function isStlUrl(url: string) {
  try {
    const pathname = new URL(url).pathname.toLowerCase();
    return pathname.endsWith(".stl");
  } catch {
    return url.toLowerCase().includes(".stl");
  }
}

function fitCameraToObject(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  object: THREE.Object3D,
) {
  const box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());

  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const fitOffset = 1.35;
  const fovRadians = (camera.fov * Math.PI) / 180;
  const distance = (maxDim / 2 / Math.tan(fovRadians / 2)) * fitOffset;

  camera.position.set(
    center.x + distance * 0.6,
    center.y + distance * 0.45,
    center.z + distance * 0.75,
  );
  camera.near = distance / 100;
  camera.far = distance * 100;
  camera.updateProjectionMatrix();

  controls.target.copy(center);
  controls.update();
}

export function Model3DViewer({ modelUrl, className }: Model3DViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);
  const [status, setStatus] = useState<ViewerStatus>("idle");
  const [wireframe, setWireframe] = useState(false);
  const displayStatus: ViewerStatus = modelUrl ? status : "idle";

  useEffect(() => {
    if (!modelUrl) {
      meshRef.current = null;
      return;
    }

    if (!isStlUrl(modelUrl)) {
      meshRef.current = null;
      queueMicrotask(() => {
        setStatus("error");
      });
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    queueMicrotask(() => {
      setStatus("loading");
    });
    meshRef.current = null;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 400);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 2000);
    camera.position.set(0, 0, 5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.45));

    const keyLight = new THREE.DirectionalLight(0xffffff, 0.85);
    keyLight.position.set(6, 10, 8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.35);
    fillLight.position.set(-6, 4, -8);
    scene.add(fillLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.1;
    controls.enablePan = false;

    const loader = new STLLoader();
    const proxyUrl = `/api/ai/model-proxy?url=${encodeURIComponent(modelUrl)}`;

    loader.load(
      proxyUrl,
      (geometry) => {
        if (disposed) {
          geometry.dispose();
          return;
        }

        geometry.computeVertexNormals();
        geometry.center();

        const material = new THREE.MeshStandardMaterial({
          color: 0x9a9a9a,
          metalness: 0.35,
          roughness: 0.45,
        });

        const mesh = new THREE.Mesh(geometry, material);
        meshRef.current = mesh;
        scene.add(mesh);
        fitCameraToObject(camera, controls, mesh);
        setStatus("ready");
      },
      undefined,
      () => {
        if (!disposed) setStatus("error");
      },
    );

    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    const onResize = () => {
      if (disposed || !container) return;
      const nextWidth = Math.max(container.clientWidth, 1);
      const nextHeight = Math.max(container.clientHeight, 400);
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight);
    };

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.dispose();

      scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach((mat) => mat.dispose());
          } else {
            child.material.dispose();
          }
        }
      });

      renderer.dispose();
      meshRef.current = null;

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [modelUrl]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const material = mesh.material;
    if (material instanceof THREE.MeshStandardMaterial) {
      material.wireframe = wireframe;
      material.needsUpdate = true;
    }
  }, [wireframe, status]);

  const rootStyle: CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    height: "100%",
  };

  return (
    <div className={className} style={rootStyle}>
      <ViewerHeader
        status={displayStatus}
        wireframe={wireframe}
        onWireframeChange={setWireframe}
      />

      <div
        ref={containerRef}
        style={{
          position: "relative",
          width: "100%",
          minHeight: 400,
          flex: 1,
          borderRadius: "var(--radius-md)",
          overflow: "hidden",
          background: "var(--bg-primary)",
        }}
      >
        {displayStatus === "idle" ? (
          <ViewerOverlay message="Select a model to preview" />
        ) : null}
        {displayStatus === "loading" ? (
          <ViewerOverlay message="Loading 3D model..." loading />
        ) : null}
        {displayStatus === "error" ? (
          <ViewerOverlay message="Model failed to load. Try downloading instead." error />
        ) : null}
      </div>

      {displayStatus === "ready" ? (
        <p style={{ margin: 0, fontSize: 11, color: "var(--text-secondary)" }}>
          Drag to rotate · Scroll to zoom · Auto-rotates when idle
        </p>
      ) : null}
    </div>
  );
}

function ViewerHeader({
  status,
  wireframe,
  onWireframeChange,
}: {
  status: ViewerStatus;
  wireframe: boolean;
  onWireframeChange: (value: boolean) => void;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        flexWrap: "wrap",
      }}
    >
      <h2
        style={{
          margin: 0,
          fontSize: 14,
          fontWeight: 700,
          letterSpacing: "0.05em",
          color: "var(--text-primary)",
        }}
      >
        3D PREVIEW
      </h2>
      {status === "ready" ? (
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.05em",
            color: "var(--text-secondary)",
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={wireframe}
            onChange={(event) => onWireframeChange(event.target.checked)}
          />
          WIREFRAME
        </label>
      ) : null}
    </div>
  );
}

function ViewerOverlay({
  message,
  loading = false,
  error = false,
}: {
  message: string;
  loading?: boolean;
  error?: boolean;
}) {
  return (
    <div
      role="status"
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        padding: 24,
        textAlign: "center",
        background: error ? "rgba(255, 68, 68, 0.06)" : "rgba(10, 10, 10, 0.72)",
        color: error ? "#ff6b6b" : "var(--text-secondary)",
        fontSize: 13,
        pointerEvents: "none",
        zIndex: 2,
      }}
    >
      {loading ? (
        <span
          className="ai-design-spinner"
          aria-hidden
          style={{
            width: 20,
            height: 20,
            border: "2px solid var(--border-default)",
            borderTopColor: "var(--accent-intelligence)",
            borderRadius: "50%",
          }}
        />
      ) : null}
      {message}
    </div>
  );
}
