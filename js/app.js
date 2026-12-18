function setStatus(text) {
  const el = document.getElementById('status');
  if (el) el.textContent = text;
}

// Gives the chair fallback colours ONLY when the model has no textures of its own.
function colourChair(model) {
  const fabric = new THREE.MeshStandardMaterial({ color: 0x6b8094, roughness: 0.85, metalness: 0, side: THREE.DoubleSide });
  const wood   = new THREE.MeshStandardMaterial({ color: 0x9e6b40, roughness: 0.6,  metalness: 0, side: THREE.DoubleSide });
  model.traverse((node) => {
    if (!node.isMesh) return;
    // Keep the real materials/textures if the model has them; only paint untextured (black) ones.
    if (node.material && node.material.map) return;
    const count = node.geometry.attributes.position.count;
    node.material = count > 5000 ? fabric : wood;
  });
}

// Centres the model on the marker, sits it on the surface and sets its size.
AFRAME.registerComponent('fit-model', {
  // size:       fit the longest side to this many marker-widths (old behaviour).
  // markerSize: REAL width of the printed marker in metres. When set, the chair shows at true 1:1 size.
  schema: { size: { default: 1.5 }, markerSize: { default: 0 }, unitsToMeters: { default: 1 } },
  init() {
    this.el.addEventListener('model-loaded', (e) => {
      const model = e.detail.model;
      colourChair(model);
      model.updateMatrixWorld(true);
      // Measure in the model's own space, before it is attached transforms apply.
      const parent = model.parent;
      parent.remove(model);
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      parent.add(model);

      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      // AR.js measures everything in marker-widths (1 unit = width of the black marker square).
      // The model is in metres, so 1:1 scale = 1 metre / marker width in metres.
      const s = this.data.markerSize > 0
        ? this.data.unitsToMeters / this.data.markerSize
        : this.data.size / Math.max(size.x, size.y, size.z);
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
