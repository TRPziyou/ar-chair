function setStatus(text) {
  const el = document.getElementById('status');
  if (el) el.textContent = text;
}

// Centres the model on the marker, sits it on the surface and sets its size.
AFRAME.registerComponent('fit-model', {
  schema: { size: { default: 1.5 } },
  init() {
    this.el.addEventListener('model-loaded', (e) => {
      const model = e.detail.model;
      model.updateMatrixWorld(true);
      // Measure in the model's own space, before it is attached transforms apply.
      const parent = model.parent;
      parent.remove(model);
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      parent.add(model);

      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const s = this.data.size / Math.max(size.x, size.y, size.z);
      model.scale.setScalar(s);
      model.position.set(-center.x * s, -box.min.y * s, -center.z * s);
      setStatus('Point the camera at the marker');
    });
    this.el.addEventListener('model-error', () => setStatus('Chair file failed to load. Check assets/chair.glb'));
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
