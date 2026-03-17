// ===== Three.js Shared Utilities =====
// Requires Three.js to be loaded before this file.
// OrbitControls loaded dynamically when needed.

const ThreeUtils = {
  // Create a labeled 3D box component
  createComponent(width, height, depth, color, label, opts = {}) {
    const group = new THREE.Group();
    
    // Box geometry
    const geometry = new THREE.BoxGeometry(width, height, depth);
    const material = new THREE.MeshPhongMaterial({
      color: color,
      transparent: true,
      opacity: opts.opacity || 0.85,
      emissive: color,
      emissiveIntensity: opts.emissiveIntensity || 0.15,
    });
    const mesh = new THREE.Mesh(geometry, material);
    group.add(mesh);

    // Edges
    const edges = new THREE.EdgesGeometry(geometry);
    const edgeMat = new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: 0.6 });
    const edgeLines = new THREE.LineSegments(edges, edgeMat);
    group.add(edgeLines);

    // Label
    if (label) {
      const sprite = ThreeUtils.createTextSprite(label, {
        fontSize: opts.fontSize || 48,
        color: '#ffffff',
        background: true,
      });
      sprite.position.set(0, height / 2 + 0.6, 0);
      sprite.scale.set(5, 1.4, 1);
      group.add(sprite);
    }

    group.userData = { baseMaterial: material, baseColor: color, label };
    return group;
  },

  // Create text sprite with optional background panel for readability
  createTextSprite(text, opts = {}) {
    const canvas = document.createElement('canvas');
    const fontSize = opts.fontSize || 40;
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Measure text for background
    ctx.font = `bold ${fontSize}px 'Segoe UI', Arial, sans-serif`;
    const metrics = ctx.measureText(text);
    const textWidth = metrics.width;

    // Draw background pill for contrast
    if (opts.background !== false) {
      const padX = 30, padY = 20;
      const bgW = textWidth + padX * 2;
      const bgH = fontSize + padY * 2;
      const bgX = (canvas.width - bgW) / 2;
      const bgY = (canvas.height - bgH) / 2;
      ctx.fillStyle = 'rgba(5, 5, 20, 0.75)';
      ctx.beginPath();
      ctx.roundRect(bgX, bgY, bgW, bgH, 12);
      ctx.fill();
      // Border
      ctx.strokeStyle = opts.borderColor || 'rgba(0, 212, 255, 0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.font = `bold ${fontSize}px 'Segoe UI', Arial, sans-serif`;
    ctx.fillStyle = opts.color || '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    const mat = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(6, 1.5, 1);
    return sprite;
  },

  // Create a glowing line between two points
  createBus(start, end, color, opts = {}) {
    const group = new THREE.Group();
    const points = [new THREE.Vector3(...start), new THREE.Vector3(...end)];
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({ color, linewidth: 2, transparent: true, opacity: 0.6 });
    const line = new THREE.Line(geo, mat);
    group.add(line);

    // Label if provided
    if (opts.label) {
      const midX = (start[0] + end[0]) / 2;
      const midY = (start[1] + end[1]) / 2 + 0.5;
      const midZ = (start[2] + end[2]) / 2;
      const sprite = ThreeUtils.createTextSprite(opts.label, { fontSize: 30, color: '#c0c0e0', borderColor: 'rgba(100,100,160,0.3)' });
      sprite.scale.set(4, 1.2, 1);
      sprite.position.set(midX, midY, midZ);
      group.add(sprite);
    }

    group.userData = { baseMaterial: mat, baseColor: color };
    return group;
  },

  // Create a data packet (sphere) for animation
  createPacket(color, size) {
    const geo = new THREE.SphereGeometry(size || 0.15, 16, 16);
    const mat = new THREE.MeshPhongMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.8,
      transparent: true,
      opacity: 0.9
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    return mesh;
  },

  // Animate a packet from start to end over duration
  animatePacket(packet, start, end, duration, onComplete) {
    packet.visible = true;
    packet.position.set(...start);
    const startTime = performance.now();
    const startVec = new THREE.Vector3(...start);
    const endVec = new THREE.Vector3(...end);

    function update() {
      const elapsed = performance.now() - startTime;
      const t = Math.min(elapsed / duration, 1);
      // Ease in-out
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      packet.position.lerpVectors(startVec, endVec, eased);
      if (t < 1) {
        requestAnimationFrame(update);
      } else {
        packet.visible = false;
        if (onComplete) onComplete();
      }
    }
    requestAnimationFrame(update);
  },

  // Highlight a component (glow effect)
  highlightComponent(group, glowColor, intensity) {
    if (!group || !group.userData || !group.userData.baseMaterial) return;
    const mat = group.userData.baseMaterial;
    mat.emissive = new THREE.Color(glowColor || group.userData.baseColor);
    mat.emissiveIntensity = intensity || 0.6;
    mat.opacity = 1;
  },

  // Reset component highlight
  resetComponent(group) {
    if (!group || !group.userData || !group.userData.baseMaterial) return;
    const mat = group.userData.baseMaterial;
    mat.emissive = new THREE.Color(group.userData.baseColor);
    mat.emissiveIntensity = 0.15;
    mat.opacity = 0.85;
  },

  // Standard scene setup
  createScene(container) {
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050510, 0.02);

    const camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(0, 5, 12);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x050510, 1);
    container.appendChild(renderer.domElement);

    // Lights
    const ambient = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambient);
    const directional = new THREE.DirectionalLight(0xffffff, 0.8);
    directional.position.set(5, 10, 7);
    scene.add(directional);
    const point1 = new THREE.PointLight(0x00d4ff, 0.5, 30);
    point1.position.set(-5, 5, 5);
    scene.add(point1);
    const point2 = new THREE.PointLight(0x8040ff, 0.3, 30);
    point2.position.set(5, 3, -5);
    scene.add(point2);

    // Grid helper
    const grid = new THREE.GridHelper(20, 20, 0x1a1a3a, 0x0a0a2a);
    grid.position.y = -2;
    scene.add(grid);

    // Handle resize
    window.addEventListener('resize', () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });

    return { scene, camera, renderer };
  },

  // Add OrbitControls for zoom/rotate/pan interaction
  addOrbitControls(camera, renderer) {
    // OrbitControls from Three.js examples (loaded via CDN in HTML)
    if (typeof THREE.OrbitControls === 'undefined') {
      console.warn('OrbitControls not loaded. Add the OrbitControls script to your HTML.');
      return null;
    }
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.autoRotate = false;
    controls.minDistance = 5;
    controls.maxDistance = 30;
    controls.maxPolarAngle = Math.PI / 1.8;
    return controls;
  },

  // Slow auto-rotation
  autoRotate(scene, speed) {
    const rotSpeed = speed || 0.001;
    function rotate() {
      scene.rotation.y += rotSpeed;
      requestAnimationFrame(rotate);
    }
    rotate();
  }
};
