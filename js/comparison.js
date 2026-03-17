// ===== Comparison Page - Animated Data Flow =====
(function() {
  const container = document.getElementById('comparisonCanvas');
  if (!container) return;

  const { scene, camera, renderer } = ThreeUtils.createScene(container);
  camera.position.set(0, 6, 14);
  camera.lookAt(0, 0, 0);

  // ===== Von Neumann side (left) =====
  const vnLabel = ThreeUtils.createTextSprite('VON NEUMANN', { fontSize: 28, color: '#00d4ff' });
  vnLabel.position.set(-5, 4, 0);
  scene.add(vnLabel);

  const vnCPU = ThreeUtils.createComponent(2, 1.2, 1.5, 0x00d4ff, 'CPU', { fontSize: 22 });
  vnCPU.position.set(-7, 0, 0);
  scene.add(vnCPU);

  const vnMem = ThreeUtils.createComponent(2, 1.2, 1.5, 0x8040ff, 'MEMORY', { fontSize: 22 });
  vnMem.position.set(-3, 0, 0);
  scene.add(vnMem);

  const vnBus = ThreeUtils.createBus([-6, 0, 0], [-4, 0, 0], 0x00d4ff, { label: 'Shared Bus' });
  scene.add(vnBus);

  // Bottleneck label
  const bottleneck = ThreeUtils.createTextSprite('⚠ BOTTLENECK', { fontSize: 20, color: '#ff3344' });
  bottleneck.position.set(-5, -2, 0);
  scene.add(bottleneck);

  // ===== Harvard side (right) =====
  const hLabel = ThreeUtils.createTextSprite('HARVARD', { fontSize: 28, color: '#8040ff' });
  hLabel.position.set(5, 4, 0);
  scene.add(hLabel);

  const hCPU = ThreeUtils.createComponent(2, 1.2, 1.5, 0x00d4ff, 'CPU', { fontSize: 22 });
  hCPU.position.set(5, 0, 0);
  scene.add(hCPU);

  const hInstr = ThreeUtils.createComponent(1.8, 1.2, 1.5, 0x8040ff, 'INSTR', { fontSize: 20 });
  hInstr.position.set(2, 2, 0);
  scene.add(hInstr);

  const hData = ThreeUtils.createComponent(1.8, 1.2, 1.5, 0xff8800, 'DATA', { fontSize: 20 });
  hData.position.set(2, -2, 0);
  scene.add(hData);

  const hBus1 = ThreeUtils.createBus([4, 0.5, 0], [2.9, 2, 0], 0x8040ff, { label: 'Instr Bus' });
  scene.add(hBus1);
  const hBus2 = ThreeUtils.createBus([4, -0.5, 0], [2.9, -2, 0], 0xff8800, { label: 'Data Bus' });
  scene.add(hBus2);

  const parallel = ThreeUtils.createTextSprite('✓ PARALLEL', { fontSize: 20, color: '#00ff88' });
  parallel.position.set(5, -4, 0);
  scene.add(parallel);

  // Divider
  const dividerGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, -4, 0),
    new THREE.Vector3(0, 5, 0)
  ]);
  const dividerMat = new THREE.LineBasicMaterial({ color: 0x303050, transparent: true, opacity: 0.5 });
  scene.add(new THREE.Line(dividerGeo, dividerMat));

  const vsLabel = ThreeUtils.createTextSprite('VS', { fontSize: 36, color: '#ffffff' });
  vsLabel.position.set(0, 0, 0.5);
  scene.add(vsLabel);

  // Packets for Von Neumann (sequential)
  const vnPacket = ThreeUtils.createPacket(0x00d4ff, 0.15);
  scene.add(vnPacket);

  // Packets for Harvard (parallel)
  const hInstrPacket = ThreeUtils.createPacket(0x8040ff, 0.15);
  scene.add(hInstrPacket);
  const hDataPacket = ThreeUtils.createPacket(0xff8800, 0.15);
  scene.add(hDataPacket);

  // VN: sequential animation
  function animateVN() {
    ThreeUtils.animatePacket(vnPacket, [-6, 0, 0], [-4, 0, 0], 1500, () => {
      ThreeUtils.animatePacket(vnPacket, [-4, 0, 0], [-6, 0, 0], 1500, () => {
        setTimeout(animateVN, 800);
      });
    });
  }

  // Harvard: parallel animation
  function animateH() {
    ThreeUtils.animatePacket(hInstrPacket, [2.9, 2, 0], [4, 0.5, 0], 1200);
    ThreeUtils.animatePacket(hDataPacket, [2.9, -2, 0], [4, -0.5, 0], 1200, () => {
      setTimeout(() => {
        ThreeUtils.animatePacket(hInstrPacket, [4, 0.5, 0], [2.9, 2, 0], 1200);
        ThreeUtils.animatePacket(hDataPacket, [4, -0.5, 0], [2.9, -2, 0], 1200, () => {
          setTimeout(animateH, 400);
        });
      }, 300);
    });
  }

  animateVN();
  animateH();

  // Animate
  let time = 0;
  function animate() {
    requestAnimationFrame(animate);
    time += 0.003;
    
    // Gentle bottleneck pulse
    bottleneck.material.opacity = 0.6 + Math.sin(time * 50) * 0.4;
    
    renderer.render(scene, camera);
  }
  animate();
})();
