// ===== Von Neumann Simulation - Full Instruction Cycle =====
(function() {
  const container = document.getElementById('vnSimCanvas');
  if (!container) return;

  const { scene, camera, renderer } = ThreeUtils.createScene(container);
  camera.position.set(0, 7, 13);
  camera.lookAt(0, 0, 0);

  // Add orbit controls for zoom/rotate/pan
  const controls = ThreeUtils.addOrbitControls(camera, renderer);

  // ===== Build components =====
  // CPU group
  const cpuGroup = new THREE.Group();
  const cpuBox = ThreeUtils.createComponent(4, 1.8, 2.5, 0x1a2a4a, 'CPU', { fontSize: 44 });
  cpuGroup.add(cpuBox);
  scene.add(cpuGroup);
  cpuGroup.position.set(0, 1.5, 0);

  // ALU (inside CPU, left)
  const alu = ThreeUtils.createComponent(1.5, 0.8, 1.2, 0x00ff88, 'ALU', { fontSize: 36 });
  alu.position.set(-0.8, 1.2, 0);
  scene.add(alu);

  // CU (inside CPU, right)
  const cu = ThreeUtils.createComponent(1.5, 0.8, 1.2, 0x4060ff, 'CU', { fontSize: 36 });
  cu.position.set(0.8, 1.2, 0);
  scene.add(cu);

  // Memory (single, bottom)
  const memory = ThreeUtils.createComponent(5, 1.5, 2.5, 0x8040ff, 'MEMORY (Shared)', { fontSize: 36 });
  memory.position.set(0, -2.5, 0);
  scene.add(memory);

  // Label showing shared nature
  const sharedLabel = ThreeUtils.createTextSprite('Instructions + Data', { fontSize: 30, color: '#ff8800', borderColor: 'rgba(255,136,0,0.3)' });
  sharedLabel.position.set(0, -4, 0);
  scene.add(sharedLabel);

  // Bus lines (vertical, connecting CPU to Memory)
  const busX = [-1, 0, 1];
  const busColors = [0x00d4ff, 0xff8800, 0x00ff88];
  const busLabels = ['Data Bus', 'Address Bus', 'Control Bus'];
  const buses = [];

  busX.forEach((x, i) => {
    const bus = ThreeUtils.createBus([x, 0.5, 0], [x, -1.5, 0], busColors[i], { label: busLabels[i] });
    scene.add(bus);
    buses.push(bus);
  });

  // Bottleneck indicator
  const bottleneckLabel = ThreeUtils.createTextSprite('⚠ SHARED BUS', { fontSize: 34, color: '#ff3344', borderColor: 'rgba(255,51,68,0.4)' });
  bottleneckLabel.position.set(2.5, -0.5, 0);
  scene.add(bottleneckLabel);

  // Data packets
  const instrPacket = ThreeUtils.createPacket(0x00d4ff, 0.18);
  scene.add(instrPacket);
  const dataPacket = ThreeUtils.createPacket(0xff8800, 0.18);
  scene.add(dataPacket);
  const resultPacket = ThreeUtils.createPacket(0x00ff88, 0.18);
  scene.add(resultPacket);

  // ===== Simulation State =====
  let currentStep = -1; // -1 = ready, 0-3 = steps
  let isRunning = false;
  let isPaused = false;
  let speed = 2;
  let animating = false;
  let cycleCount = 0;

  const steps = [
    {
      title: '1. FETCH',
      desc: 'The Control Unit (CU) sends the address of the next instruction to Memory via the Address Bus. The instruction is then loaded from Memory back to the CPU via the Data Bus. Since both instructions and data share the same bus, data access must WAIT.',
      component: '🔵 Control Unit → Memory',
      highlightComponents: [cu, memory],
      highlightColor: 0x00d4ff,
      action: (cb) => {
        ThreeUtils.highlightComponent(cu, 0x00d4ff, 0.8);
        ThreeUtils.highlightComponent(memory, 0x00d4ff, 0.5);
        const d = 1800 / speed;
        // Address goes down
        ThreeUtils.animatePacket(instrPacket, [0, 0.5, 0], [0, -1.5, 0], d, () => {
          // Instruction comes back up
          ThreeUtils.animatePacket(instrPacket, [-1, -1.5, 0], [-1, 0.5, 0], d, () => {
            cb();
          });
        });
      }
    },
    {
      title: '2. DECODE',
      desc: 'The Control Unit decodes the fetched instruction — it determines what operation to perform (e.g., ADD, SUB, LOAD) and identifies what data or addresses are needed. No bus activity during this phase — the CPU works internally.',
      component: '🔵 Control Unit (internal)',
      highlightComponents: [cu],
      highlightColor: 0x8040ff,
      action: (cb) => {
        resetAll();
        ThreeUtils.highlightComponent(cu, 0x8040ff, 1.0);
        // Internal processing - just a delay with glow
        setTimeout(() => { cb(); }, 1500 / speed);
      }
    },
    {
      title: '3. EXECUTE',
      desc: 'The ALU performs the actual computation (addition, comparison, etc.). If more data is needed from Memory, it must use the SAME bus that was just used for fetching — this is the VON NEUMANN BOTTLENECK. The CPU waits while data travels.',
      component: '🟢 ALU + ⚠️ Data Bus (bottleneck)',
      highlightComponents: [alu, memory],
      highlightColor: 0x00ff88,
      action: (cb) => {
        resetAll();
        ThreeUtils.highlightComponent(alu, 0x00ff88, 1.0);
        // Need data from memory - bottleneck!
        ThreeUtils.highlightComponent(memory, 0xff3344, 0.5);
        bottleneckLabel.material.opacity = 1;
        const d = 2000 / speed;
        ThreeUtils.animatePacket(dataPacket, [-1, -1.5, 0], [-1, 0.5, 0], d, () => {
          ThreeUtils.highlightComponent(alu, 0x00ff88, 1.0);
          setTimeout(() => { cb(); }, 800 / speed);
        });
      }
    },
    {
      title: '4. STORE',
      desc: 'The result computed by the ALU is written back to Memory via the shared Data Bus. The Program Counter is updated to the next instruction address. The cycle then repeats from FETCH.',
      component: '🟠 ALU → Memory (Data Bus)',
      highlightComponents: [alu, memory],
      highlightColor: 0xff8800,
      action: (cb) => {
        resetAll();
        ThreeUtils.highlightComponent(alu, 0xff8800, 0.6);
        ThreeUtils.highlightComponent(memory, 0xff8800, 0.5);
        const d = 1800 / speed;
        ThreeUtils.animatePacket(resultPacket, [-1, 0.5, 0], [-1, -1.5, 0], d, () => {
          cb();
        });
      }
    }
  ];

  function resetAll() {
    [cpuBox, alu, cu, memory].forEach(c => ThreeUtils.resetComponent(c));
    bottleneckLabel.material.opacity = 0.5;
    instrPacket.visible = false;
    dataPacket.visible = false;
    resultPacket.visible = false;
  }

  function updateUI() {
    // Step dots
    document.querySelectorAll('.step-dot').forEach((dot, i) => {
      dot.classList.remove('active', 'completed');
      if (i === currentStep) dot.classList.add('active');
      else if (i < currentStep) dot.classList.add('completed');
    });

    // Explanation
    const titleEl = document.getElementById('stepTitle');
    const descEl = document.getElementById('stepDesc');
    const compEl = document.getElementById('activeComponent');

    if (currentStep >= 0 && currentStep < steps.length) {
      const step = steps[currentStep];
      titleEl.textContent = step.title;
      descEl.innerHTML = step.desc;
      compEl.textContent = step.component;
      compEl.style.display = 'inline-flex';
    } else {
      titleEl.textContent = cycleCount > 0 ? `Cycle ${cycleCount} Complete!` : 'Ready to Start';
      descEl.innerHTML = cycleCount > 0
        ? `Completed ${cycleCount} full instruction cycle(s). The cycle repeats continuously. Press <strong>Start</strong> to continue.`
        : 'Press <strong>Start</strong> to begin the instruction cycle simulation, or <strong>Step</strong> to advance one phase at a time.';
      compEl.style.display = 'none';
    }
  }

  function runStep(stepIndex, callback) {
    if (stepIndex >= steps.length) {
      cycleCount++;
      currentStep = -1;
      resetAll();
      updateUI();
      if (isRunning && !isPaused) {
        setTimeout(() => runCycle(), 500 / speed);
      }
      return;
    }

    currentStep = stepIndex;
    animating = true;
    updateUI();

    steps[stepIndex].action(() => {
      animating = false;
      if (callback) callback();
    });
  }

  function runCycle() {
    if (!isRunning || isPaused) return;
    let step = 0;
    function nextStep() {
      if (!isRunning || isPaused) return;
      runStep(step, () => {
        step++;
        if (step < steps.length) {
          setTimeout(nextStep, 400 / speed);
        } else {
          cycleCount++;
          currentStep = -1;
          resetAll();
          updateUI();
          if (isRunning && !isPaused) {
            setTimeout(runCycle, 600 / speed);
          }
        }
      });
    }
    nextStep();
  }

  // ===== Control handlers =====
  document.getElementById('btnStart').addEventListener('click', () => {
    if (animating) return;
    isRunning = true;
    isPaused = false;
    runCycle();
  });

  document.getElementById('btnPause').addEventListener('click', () => {
    isPaused = !isPaused;
    document.getElementById('btnPause').textContent = isPaused ? '▶ Resume' : '⏸ Pause';
    if (!isPaused && isRunning) runCycle();
  });

  document.getElementById('btnReset').addEventListener('click', () => {
    isRunning = false;
    isPaused = false;
    currentStep = -1;
    cycleCount = 0;
    animating = false;
    resetAll();
    updateUI();
    document.getElementById('btnPause').textContent = '⏸ Pause';
  });

  document.getElementById('btnStep').addEventListener('click', () => {
    if (animating) return;
    isRunning = false;
    isPaused = false;
    const nextStep = (currentStep + 1) % steps.length;
    runStep(nextStep, () => {
      if (nextStep === steps.length - 1) {
        cycleCount++;
        setTimeout(() => {
          currentStep = -1;
          resetAll();
          updateUI();
        }, 600);
      }
    });
  });

  document.getElementById('speedSlider').addEventListener('input', (e) => {
    speed = parseFloat(e.target.value);
    document.getElementById('speedLabel').textContent = speed + 'x';
  });

  // Initial state
  updateUI();

  // Animation loop
  let time = 0;
  function animate() {
    requestAnimationFrame(animate);
    if (controls) controls.update();
    renderer.render(scene, camera);
  }
  animate();
})();
