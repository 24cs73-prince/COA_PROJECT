// ===== Harvard Simulation - Full Instruction Cycle with Parallel Access =====
(function() {
  const container = document.getElementById('harvSimCanvas');
  if (!container) return;

  const { scene, camera, renderer } = ThreeUtils.createScene(container);
  camera.position.set(0, 7, 14);
  camera.lookAt(0, 0, 0);

  // Add orbit controls for zoom/rotate/pan
  const controls = ThreeUtils.addOrbitControls(camera, renderer);

  // ===== Build components =====
  // CPU (center-top)
  const cpuBox = ThreeUtils.createComponent(4, 1.8, 2.5, 0x1a2a4a, 'CPU', { fontSize: 44 });
  cpuBox.position.set(0, 2, 0);
  scene.add(cpuBox);

  // ALU
  const alu = ThreeUtils.createComponent(1.5, 0.8, 1.2, 0x00ff88, 'ALU', { fontSize: 36 });
  alu.position.set(-0.8, 1.7, 0);
  scene.add(alu);

  // CU
  const cu = ThreeUtils.createComponent(1.5, 0.8, 1.2, 0x4060ff, 'CU', { fontSize: 36 });
  cu.position.set(0.8, 1.7, 0);
  scene.add(cu);

  // Instruction Memory (left)
  const instrMem = ThreeUtils.createComponent(3, 1.5, 2, 0x8040ff, 'INSTR MEMORY', { fontSize: 34 });
  instrMem.position.set(-4, -2.5, 0);
  scene.add(instrMem);

  const instrLabel = ThreeUtils.createTextSprite('Instructions Only', { fontSize: 28, color: '#aa70ff', borderColor: 'rgba(128,64,255,0.3)' });
  instrLabel.position.set(-4, -4, 0);
  scene.add(instrLabel);

  // Data Memory (right)
  const dataMem = ThreeUtils.createComponent(3, 1.5, 2, 0xff8800, 'DATA MEMORY', { fontSize: 34 });
  dataMem.position.set(4, -2.5, 0);
  scene.add(dataMem);

  const dataLabel = ThreeUtils.createTextSprite('Data Only', { fontSize: 28, color: '#ffaa44', borderColor: 'rgba(255,136,0,0.3)' });
  dataLabel.position.set(4, -4, 0);
  scene.add(dataLabel);

  // Instruction Buses (left side)
  const instrBus = ThreeUtils.createBus([-1.2, 0.8, 0], [-3, -1.5, 0], 0x8040ff, { label: 'Instr Bus' });
  scene.add(instrBus);

  // Data Buses (right side)
  const dataBus = ThreeUtils.createBus([1.2, 0.8, 0], [3, -1.5, 0], 0xff8800, { label: 'Data Bus' });
  scene.add(dataBus);

  // Parallel indicator
  const parallelLabel = ThreeUtils.createTextSprite('✓ PARALLEL ACCESS — No Bottleneck!', { fontSize: 30, color: '#00ff88', borderColor: 'rgba(0,255,136,0.3)' });
  parallelLabel.position.set(0, -5, 0);
  scene.add(parallelLabel);

  // Data packets
  const instrPacket = ThreeUtils.createPacket(0x8040ff, 0.18);
  scene.add(instrPacket);
  const dataPacket = ThreeUtils.createPacket(0xff8800, 0.18);
  scene.add(dataPacket);
  const resultPacket = ThreeUtils.createPacket(0x00ff88, 0.18);
  scene.add(resultPacket);

  // ===== Simulation State =====
  let currentStep = -1;
  let isRunning = false;
  let isPaused = false;
  let speed = 2;
  let animating = false;
  let cycleCount = 0;

  const steps = [
    {
      title: '1. FETCH (via Instruction Bus)',
      desc: 'The Control Unit fetches the next instruction from <strong>Instruction Memory</strong> through the dedicated <strong>Instruction Bus</strong>. The Data Bus remains completely free — already a huge advantage over Von Neumann! The next data operation could start immediately.',
      component: '🔵 CU ← Instruction Memory (Instruction Bus)',
      action: (cb) => {
        ThreeUtils.highlightComponent(cu, 0x8040ff, 0.8);
        ThreeUtils.highlightComponent(instrMem, 0x8040ff, 0.5);
        const d = 1500 / speed;
        ThreeUtils.animatePacket(instrPacket, [-3, -1.5, 0], [-1.2, 0.8, 0], d, () => {
          cb();
        });
      }
    },
    {
      title: '2. DECODE (internal)',
      desc: 'The Control Unit decodes the instruction internally. Since Harvard architecture supports pipelining naturally, the <strong>next instruction could already be fetched</strong> while this one is being decoded — both buses are available!',
      component: '🔵 Control Unit (internal processing)',
      action: (cb) => {
        resetAll();
        ThreeUtils.highlightComponent(cu, 0x8040ff, 1.0);
        // Show a hint of the next fetch happening simultaneously
        setTimeout(() => {
          // Faint packet showing prefetch
          instrPacket.material.opacity = 0.3;
          ThreeUtils.animatePacket(instrPacket, [-3, -1.5, 0], [-2, -0.5, 0], 1200 / speed);
          cb();
        }, 1200 / speed);
      }
    },
    {
      title: '3. EXECUTE (Parallel Access!)',
      desc: 'The ALU performs the computation. It fetches data from <strong>Data Memory</strong> via the <strong>Data Bus</strong>. SIMULTANEOUSLY, the instruction bus can prefetch the next instruction. <strong>Both buses work in parallel — no bottleneck!</strong> This is the key advantage of Harvard Architecture.',
      component: '🟢 ALU + Data Memory (Data Bus) || Instruction prefetch',
      action: (cb) => {
        resetAll();
        ThreeUtils.highlightComponent(alu, 0x00ff88, 1.0);
        ThreeUtils.highlightComponent(dataMem, 0xff8800, 0.5);
        ThreeUtils.highlightComponent(instrMem, 0x8040ff, 0.3);
        const d = 1500 / speed;
        // Data fetch + instruction prefetch SIMULTANEOUSLY
        ThreeUtils.animatePacket(dataPacket, [3, -1.5, 0], [1.2, 0.8, 0], d);
        instrPacket.material.opacity = 0.5;
        ThreeUtils.animatePacket(instrPacket, [-3, -1.5, 0], [-1.2, 0.8, 0], d, () => {
          instrPacket.material.opacity = 0.9;
          setTimeout(() => { cb(); }, 500 / speed);
        });
      }
    },
    {
      title: '4. STORE (via Data Bus)',
      desc: 'Results are written back to <strong>Data Memory</strong> via the Data Bus. The Instruction Bus is still free, so the next instruction can be fetched at the same time. This <strong>overlapping of operations</strong> (pipelining) makes Harvard architecture significantly faster for embedded and real-time applications.',
      component: '🟠 ALU → Data Memory (Data Bus)',
      action: (cb) => {
        resetAll();
        ThreeUtils.highlightComponent(alu, 0xff8800, 0.6);
        ThreeUtils.highlightComponent(dataMem, 0xff8800, 0.5);
        const d = 1500 / speed;
        ThreeUtils.animatePacket(resultPacket, [1.2, 0.8, 0], [3, -1.5, 0], d, () => {
          cb();
        });
      }
    }
  ];

  function resetAll() {
    [cpuBox, alu, cu, instrMem, dataMem].forEach(c => ThreeUtils.resetComponent(c));
    instrPacket.visible = false;
    instrPacket.material.opacity = 0.9;
    dataPacket.visible = false;
    resultPacket.visible = false;
  }

  function updateUI() {
    document.querySelectorAll('.step-dot').forEach((dot, i) => {
      dot.classList.remove('active', 'completed');
      if (i === currentStep) dot.classList.add('active');
      else if (i < currentStep) dot.classList.add('completed');
    });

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
        ? `Completed ${cycleCount} cycle(s) with parallel access. Notice how instruction and data can travel simultaneously!`
        : 'Press <strong>Start</strong> to begin the Harvard instruction cycle, or <strong>Step</strong> to advance one phase at a time.';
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
        setTimeout(() => runCycle(), 400 / speed);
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
          setTimeout(nextStep, 300 / speed);
        } else {
          cycleCount++;
          currentStep = -1;
          resetAll();
          updateUI();
          if (isRunning && !isPaused) {
            setTimeout(runCycle, 500 / speed);
          }
        }
      });
    }
    nextStep();
  }

  // Controls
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
    const nextS = (currentStep + 1) % steps.length;
    runStep(nextS, () => {
      if (nextS === steps.length - 1) {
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

  updateUI();

  let time = 0;
  function animate() {
    requestAnimationFrame(animate);
    if (controls) controls.update();
    renderer.render(scene, camera);
  }
  animate();
})();
