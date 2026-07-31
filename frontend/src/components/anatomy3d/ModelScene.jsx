import { Suspense, useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF, useProgress, Html } from "@react-three/drei";
import * as THREE from "three";
import { getModelById, getModelPath } from "../../data/anatomyModelRegistry";
import ModelErrorBoundary from "./ModelErrorBoundary";
import AttributionBadge from "./AttributionBadge";
import { Box, Typography, CircularProgress } from "@mui/material";

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, bgcolor: 'rgba(0,0,0,0.7)', p: 3, borderRadius: 2, backdropFilter: 'blur(4px)' }}>
        <CircularProgress variant="determinate" value={progress} size={40} thickness={4} />
        <Typography variant="body2" sx={{ color: '#fff', fontWeight: 600 }}>{Math.round(progress)}% loaded</Typography>
      </Box>
    </Html>
  );
}

function LoadedModel({ path }) {
  const { scene } = useGLTF(path);
  const { camera, controls } = useThree();

  useEffect(() => {
    // CRITICAL: auto-frame the camera to each model's actual bounding box.
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;

    camera.position.set(center.x, center.y, center.z + maxDim * 2);
    camera.near = maxDim / 100;
    camera.far = maxDim * 100;
    camera.updateProjectionMatrix();

    if (controls) {
      controls.target.copy(center);
      controls.update();
    }
  }, [scene, camera, controls]);

  return <primitive object={scene} />;
}

export default function ModelScene({ modelId }) {
  const model = getModelById(modelId);
  const path = model ? getModelPath(model.folder) : null;

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
      <ModelErrorBoundary key={modelId}>
        <Canvas camera={{ fov: 45 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 10, 5]} intensity={1} />
          <directionalLight position={[-5, -10, -5]} intensity={0.5} />
          <Suspense fallback={<Loader />}>
            {path && <LoadedModel path={path} />}
          </Suspense>
          <OrbitControls makeDefault enableDamping dampingFactor={0.05} />
        </Canvas>
      </ModelErrorBoundary>
      {model && <AttributionBadge folder={model.folder} />}
    </Box>
  );
}
