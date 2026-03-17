// ===== Von Neumann Detail - 3D Block Diagram =====
(function() {
  const container = document.getElementById('vnDiagram');
  if (!container) return;

  const { scene, camera, renderer } = ThreeUtils.createScene(container);
  camera.position.set(0, 6, 10);
  camera.lookAt(0, 0, 0);

  // CPU
  const cpu = ThreeUtils.createComponent(3, 1.5, 2, 0x00d4ff, 'CPU');
  cpu.position.set(-4, 0, 0);
  scene.add(cpu);

  // ALU inside CPU
  const alu = ThreeUtils.createComponent(1.2, 0.6, 0.8, 0x00ff88, 'ALU', { fontSize: 20 });
  alu.position.set(-4.5, -0.2, 0);
  scene.add(alu);

  // CU inside CPU
  const cu = ThreeUtils.createComponent(1.2, 0.6, 0.8, 0x4060ff, 'CU', { fontSize: 20 });
  cu.position.set(-3.5, -0.2, 0);
  scene.add(cu);

  // Memory (single)
  const memory = ThreeUtils.createComponent(3, 1.5, 2, 0x8040ff, 'MEMORY');
  memory.position.set(4, 0, 0);
  scene.add(memory);

  // Instruction label
  const instrLabel = ThreeUtils.createTextSprite('Instructions + Data', { fontSize: 18, color: '#ff8800' });
  instrLabel.position.set(4, -1.5, 0);
  scene.add(instrLabel);

  // Bus lines
  const dataBus = ThreeUtils.createBus([-2.5, 0.3, 0], [2.5, 0.3, 0], 0x00d4ff, { label: 'Data Bus' });
  scene.add(dataBus);

  const addrBus = ThreeUtils.createBus([-2.5, 0, 0], [2.5, 0, 0], 0xff8800, { label: 'Address Bus' });
  scene.add(addrBus);

  const ctrlBus = ThreeUtils.createBus([-2.5, -0.3, 0], [2.5, -0.3, 0], 0x00ff88, { label: 'Control Bus' });
  scene.add(ctrlBus);

  // Bottleneck indicator
  const bottleneckLabel = ThreeUtils.createTextSprite('⚠ SHARED BUS (Bottleneck)', { fontSize: 22, color: '#ff3344' });
  bottleneckLabel.position.set(0, -1.5, 0);
  scene.add(bottleneckLabel);

  // Data packets
  const packet1 = ThreeUtils.createPacket(0x00d4ff, 0.15);
  scene.add(packet1);
  const packet2 = ThreeUtils.createPacket(0xff8800, 0.12);
  scene.add(packet2);

  // Animate packets back and forth
  let lastTime = 0;
  function sendPackets() {
    ThreeUtils.animatePacket(packet1, [-2.5, 0.3, 0], [2.5, 0.3, 0], 2000, () => {
      ThreeUtils.animatePacket(packet1, [2.5, 0.3, 0], [-2.5, 0.3, 0], 2000, () => {
        setTimeout(sendPackets, 500);
      });
    });
    setTimeout(() => {
      ThreeUtils.animatePacket(packet2, [-2.5, 0, 0], [2.5, 0, 0], 2500, () => {
        ThreeUtils.animatePacket(packet2, [2.5, 0, 0], [-2.5, 0, 0], 2500);
      });
    }, 1000);
  }
  sendPackets();

  // Slow rotation
  let time = 0;
  function animate() {
    requestAnimationFrame(animate);
    time += 0.005;
    scene.rotation.y = Math.sin(time) * 0.15;
    renderer.render(scene, camera);
  }
  animate();
})();
