// ===== Home Page - 3D Hero Scene =====
(function() {
  const container = document.getElementById('heroCanvas');
  if (!container) return;

  const { scene, camera, renderer } = ThreeUtils.createScene(container);
  camera.position.set(0, 3, 8);
  camera.lookAt(0, 0, 0);

  // Build a stylized CPU model
  const cpuGroup = new THREE.Group();

  // Main CPU body
  const cpuBody = new THREE.Mesh(
    new THREE.BoxGeometry(3, 0.6, 3),
    new THREE.MeshPhongMaterial({
      color: 0x1a1a3a,
      emissive: 0x00d4ff,
      emissiveIntensity: 0.1,
      transparent: true,
      opacity: 0.9
    })
  );
  cpuGroup.add(cpuBody);

  // CPU die (center)
  const cpuDie = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.65, 1.5),
    new THREE.MeshPhongMaterial({
      color: 0x00d4ff,
      emissive: 0x00d4ff,
      emissiveIntensity: 0.3,
      transparent: true,
      opacity: 0.8
    })
  );
  cpuDie.position.y = 0.05;
  cpuGroup.add(cpuDie);

  // Circuit traces
  const traceColor = 0x00d4ff;
  const traceMat = new THREE.MeshBasicMaterial({ color: traceColor, transparent: true, opacity: 0.4 });
  
  for (let i = 0; i < 8; i++) {
    // Top/bottom traces
    const trace = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.62, 0.5), traceMat);
    trace.position.set(-0.9 + i * 0.25, 0, 1.75);
    cpuGroup.add(trace);
    
    const trace2 = trace.clone();
    trace2.position.z = -1.75;
    cpuGroup.add(trace2);
  }

  for (let i = 0; i < 8; i++) {
    const trace = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.04), traceMat);
    trace.position.set(1.75, 0, -0.9 + i * 0.25);
    cpuGroup.add(trace);
    
    const trace2 = trace.clone();
    trace2.position.x = -1.75;
    cpuGroup.add(trace2);
  }

  // Pins
  const pinGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.4, 6);
  const pinMat = new THREE.MeshPhongMaterial({ color: 0xcccccc, emissive: 0x444444 });
  
  for (let x = -1; x <= 1; x += 0.25) {
    for (let z = -1; z <= 1; z += 0.25) {
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.set(x, -0.5, z);
      cpuGroup.add(pin);
    }
  }

  // Floating memory modules
  const memGroup = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const mem = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 1.5, 0.1),
      new THREE.MeshPhongMaterial({
        color: 0x8040ff,
        emissive: 0x8040ff,
        emissiveIntensity: 0.2,
        transparent: true,
        opacity: 0.7
      })
    );
    mem.position.set(3.5 + i * 0.5, 1 + Math.sin(i) * 0.3, -1 + i * 0.5);
    memGroup.add(mem);

    // Memory chips
    for (let j = 0; j < 4; j++) {
      const chip = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.15, 0.12),
        new THREE.MeshPhongMaterial({ color: 0x2a2a4a, emissive: 0x8040ff, emissiveIntensity: 0.1 })
      );
      chip.position.set(mem.position.x, mem.position.y - 0.4 + j * 0.25, mem.position.z);
      memGroup.add(chip);
    }
  }

  // Floating data particles
  const particleGroup = new THREE.Group();
  const particleCount = 60;
  const particleGeo = new THREE.SphereGeometry(0.04, 8, 8);

  for (let i = 0; i < particleCount; i++) {
    const color = Math.random() > 0.5 ? 0x00d4ff : 0x8040ff;
    const pMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6 });
    const p = new THREE.Mesh(particleGeo, pMat);
    p.position.set(
      (Math.random() - 0.5) * 12,
      (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 8
    );
    p.userData = {
      speed: 0.002 + Math.random() * 0.005,
      offset: Math.random() * Math.PI * 2
    };
    particleGroup.add(p);
  }

  scene.add(cpuGroup);
  scene.add(memGroup);
  scene.add(particleGroup);

  // Connection lines (data bus visualization)
  const lineMat = new THREE.LineBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.15 });
  for (let i = 0; i < 5; i++) {
    const points = [
      new THREE.Vector3(1.5, 0, 0),
      new THREE.Vector3(2.5, 0.5 + i * 0.2, -0.5 + i * 0.3),
      new THREE.Vector3(3.5, 1, -1 + i * 0.5)
    ];
    const curve = new THREE.QuadraticBezierCurve3(points[0], points[1], points[2]);
    const curvePoints = curve.getPoints(20);
    const lineGeo = new THREE.BufferGeometry().setFromPoints(curvePoints);
    scene.add(new THREE.Line(lineGeo, lineMat));
  }

  // Animation loop
  let time = 0;
  function animate() {
    requestAnimationFrame(animate);
    time += 0.01;

    // Rotate CPU slowly
    cpuGroup.rotation.y = Math.sin(time * 0.5) * 0.3;
    cpuGroup.rotation.x = Math.sin(time * 0.3) * 0.1;
    cpuGroup.position.y = Math.sin(time * 0.7) * 0.2;

    // CPU die glow pulse
    cpuDie.material.emissiveIntensity = 0.2 + Math.sin(time * 2) * 0.15;

    // Float memory
    memGroup.children.forEach((child, i) => {
      child.position.y += Math.sin(time + i * 0.5) * 0.002;
    });

    // Animate particles
    particleGroup.children.forEach(p => {
      const d = p.userData;
      p.position.y += Math.sin(time * 2 + d.offset) * 0.003;
      p.position.x += Math.cos(time * 1.5 + d.offset) * 0.002;
      p.material.opacity = 0.3 + Math.sin(time * 3 + d.offset) * 0.3;
    });

    renderer.render(scene, camera);
  }
  animate();
})();
