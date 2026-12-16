function setStatus(text) {
  const el = document.getElementById('status');
  if (el) el.textContent = text;
}

AFRAME.registerComponent('fit-model', {
  schema: { size: { default: 0.8 } },
  init() {
    this.fitted = false;

    const applyFit = (model) => {
      if (!model || this.fitted) return;
      this.fitted = true;

      model.traverse((child) => {
        if (child.isMesh && child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => {
            m.side = THREE.DoubleSide;
            m.needsUpdate = true;
          });
        }
      });

      this.el.object3D.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      if (box.isEmpty()) return;

      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const s = this.data.size / maxDim;

      model.scale.multiplyScalar(s);
      model.updateMatrixWorld(true);

      const scaledBox = new THREE.Box3().setFromObject(model);
      const scaledCenter = scaledBox.getCenter(new THREE.Vector3());

      model.position.x += -scaledCenter.x;
      model.position.z += -scaledCenter.z;
      model.position.y += -scaledBox.min.y;

      setStatus('Point the camera at the marker');
    };

    this.el.addEventListener('model-loaded', (e) => {
      applyFit(e.detail.model);
    });

    const existingMesh = this.el.getObject3D('mesh');
    if (existingMesh) {
      applyFit(existingMesh);
    }

    this.el.addEventListener('model-error', (err) => {
      console.error('GLTF load error:', err);
      setStatus('Chair file failed to load. Check assets/chair.glb');
    });
  }
});

AFRAME.registerComponent('marker-status', {
  init() {
    this.el.addEventListener('markerFound', () => setStatus('Marker found'));
    this.el.addEventListener('markerLost', () => setStatus('Point the camera at the marker'));
  }
});

window.addEventListener('camera-error', () =>
  setStatus('Camera blocked. Allow camera access and reload.'));
