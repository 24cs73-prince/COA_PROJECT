// ===== Real-World Page - 3D Device Showcase =====
(function() {
  const container = document.getElementById('realWorldCanvas');
  if (!container) return;

  const { scene, camera, renderer } = ThreeUtils.createScene(container);
  camera.position.set(0, 4, 10);
  camera.lookAt(0, 0, 0);

  // Laptop (Von Neumann)
  const laptopBase = new THREE.Mesh(
    new THREE.BoxGeometry(3, 0.15, 2),
    new THREE.MeshPhongMaterial({ color: 0x2a2a4a, emissive: 0x00d4ff, emissiveIntensity: 0.1 })
  );
  laptopBase.position.set(-4, 0, 0);
  scene.add(laptopBase);

  const laptopScreen = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 2, 0.08),
    new THREE.MeshPhongMaterial({ color: 0x00d4ff, emissive: 0x00d4ff, emissiveIntensity: 0.3, transparent: true, opacity: 0.7 })
  );
  laptopScreen.position.set(-4, 1.1, -0.9);
  laptopScreen.rotation.x = -0.15;
  scene.add(laptopScreen);

  const laptopLabel = ThreeUtils.createTextSprite('Von Neumann', { fontSize: 22, color: '#00d4ff' });
  laptopLabel.position.set(-4, 2.5, 0);
  scene.add(laptopLabel);

  const pcLabel = ThreeUtils.createTextSprite('💻 PC / Laptop', { fontSize: 18, color: '#a0a0c0' });
  pcLabel.position.set(-4, -1, 0);
  scene.add(pcLabel);

  // Microcontroller chip (Harvard)
  const mcuBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.3, 1.5),
    new THREE.MeshPhongMaterial({ color: 0x1a1a3a, emissive: 0x8040ff, emissiveIntensity: 0.2 })
  );
  mcuBody.position.set(4, 0, 0);
  scene.add(mcuBody);

  const mcuDie = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.32, 0.8),
    new THREE.MeshPhongMaterial({ color: 0x8040ff, emissive: 0x8040ff, emissiveIntensity: 0.4, transparent: true, opacity: 0.8 })
  );
  mcuDie.position.set(4, 0.02, 0);
  scene.add(mcuDie);

  // MCU Pins
  const pinGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6);
  const pinMat = new THREE.MeshPhongMaterial({ color: 0xcccccc });
  for (let i = -3; i <= 3; i++) {
    const pin1 = new THREE.Mesh(pinGeo, pinMat);
    pin1.position.set(4 + i * 0.15, -0.3, 0.75);
    scene.add(pin1);
    const pin2 = pin1.clone();
    pin2.position.z = -0.75;
    scene.add(pin2);
  }

  const mcuLabel = ThreeUtils.createTextSprite('Harvard', { fontSize: 22, color: '#8040ff' });
  mcuLabel.position.set(4, 2.5, 0);
  scene.add(mcuLabel);

  const arduinoLabel = ThreeUtils.createTextSprite('🤖 Microcontroller', { fontSize: 18, color: '#a0a0c0' });
  arduinoLabel.position.set(4, -1, 0);
  scene.add(arduinoLabel);

  // Arrow between them
  const vsLabel = ThreeUtils.createTextSprite('VS', { fontSize: 30, color: '#ffffff' });
  vsLabel.position.set(0, 0.5, 0);
  scene.add(vsLabel);

  // Floating particles
  for (let i = 0; i < 30; i++) {
    const color = i < 15 ? 0x00d4ff : 0x8040ff;
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 8, 8),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4 })
    );
    p.position.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    p.userData = { oy: p.position.y, speed: 0.5 + Math.random() };
    scene.add(p);
  }

  let time = 0;
  function animate() {
    requestAnimationFrame(animate);
    time += 0.01;
    laptopScreen.material.emissiveIntensity = 0.2 + Math.sin(time * 2) * 0.15;
    mcuDie.material.emissiveIntensity = 0.3 + Math.sin(time * 3) * 0.2;
    scene.rotation.y = Math.sin(time * 0.3) * 0.1;
    renderer.render(scene, camera);
  }
  animate();
})();
