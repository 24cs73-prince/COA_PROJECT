// ===== Harvard Detail - 3D Block Diagram =====
(function() {
  const container = document.getElementById('harvardDiagram');
  if (!container) return;

  const { scene, camera, renderer } = ThreeUtils.createScene(container);
  camera.position.set(0, 7, 12);
  camera.lookAt(0, 0, 0);

  // CPU (center)
  const cpu = ThreeUtils.createComponent(3, 1.5, 2, 0x00d4ff, 'CPU');
  cpu.position.set(0, 0, 0);
  scene.add(cpu);

  // ALU
  const alu = ThreeUtils.createComponent(1.2, 0.6, 0.8, 0x00ff88, 'ALU', { fontSize: 20 });
  alu.position.set(-0.5, -0.2, 0);
  scene.add(alu);

  // CU
  const cu = ThreeUtils.createComponent(1.2, 0.6, 0.8, 0x4060ff, 'CU', { fontSize: 20 });
  cu.position.set(0.5, -0.2, 0);
  scene.add(cu);

  // Instruction Memory (left)
  const instrMem = ThreeUtils.createComponent(2.5, 1.5, 2, 0x8040ff, 'INSTR MEM');
  instrMem.position.set(-6, 0, 0);
  scene.add(instrMem);

  const instrLabel = ThreeUtils.createTextSprite('Instructions Only', { fontSize: 18, color: '#8040ff' });
  instrLabel.position.set(-6, -1.5, 0);
  scene.add(instrLabel);

  // Data Memory (right)
  const dataMem = ThreeUtils.createComponent(2.5, 1.5, 2, 0xff8800, 'DATA MEM');
  dataMem.position.set(6, 0, 0);
  scene.add(dataMem);

  const dataLabel = ThreeUtils.createTextSprite('Data Only', { fontSize: 18, color: '#ff8800' });
  dataLabel.position.set(6, -1.5, 0);
  scene.add(dataLabel);

  // Instruction Buses (left)
  const instrBus1 = ThreeUtils.createBus([-1.5, 0.3, 0], [-4.75, 0.3, 0], 0x8040ff, { label: 'Instr Bus' });
  scene.add(instrBus1);
  const instrBus2 = ThreeUtils.createBus([-1.5, -0.3, 0], [-4.75, -0.3, 0], 0xaa60ff);
  scene.add(instrBus2);

  // Data Buses (right)
  const dataBus1 = ThreeUtils.createBus([1.5, 0.3, 0], [4.75, 0.3, 0], 0xff8800, { label: 'Data Bus' });
  scene.add(dataBus1);
  const dataBus2 = ThreeUtils.createBus([1.5, -0.3, 0], [4.75, -0.3, 0], 0xffaa44);
  scene.add(dataBus2);

  // Parallel indicator
  const parallelLabel = ThreeUtils.createTextSprite('✓ PARALLEL ACCESS', { fontSize: 22, color: '#00ff88' });
  parallelLabel.position.set(0, -2.5, 0);
  scene.add(parallelLabel);

  // Data packets
  const instrPacket = ThreeUtils.createPacket(0x8040ff, 0.15);
  scene.add(instrPacket);
  const dataPacket = ThreeUtils.createPacket(0xff8800, 0.15);
  scene.add(dataPacket);

  // Animate packets simultaneously
  function sendPackets() {
    // Both travel at the same time (parallel!)
    ThreeUtils.animatePacket(instrPacket, [-4.75, 0.3, 0], [-1.5, 0.3, 0], 1800, () => {
      ThreeUtils.animatePacket(instrPacket, [-1.5, 0.3, 0], [-4.75, 0.3, 0], 1800, () => {
        setTimeout(sendPackets, 300);
      });
    });
    ThreeUtils.animatePacket(dataPacket, [4.75, 0.3, 0], [1.5, 0.3, 0], 1800, () => {
      ThreeUtils.animatePacket(dataPacket, [1.5, 0.3, 0], [4.75, 0.3, 0], 1800);
    });
  }
  sendPackets();

  let time = 0;
  function animate() {
    requestAnimationFrame(animate);
    time += 0.005;
    scene.rotation.y = Math.sin(time) * 0.15;
    renderer.render(scene, camera);
  }
  animate();
})();
