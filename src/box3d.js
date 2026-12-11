(() => {
  const THREE = window.THREE;
  const host = document.getElementById('box3dStage');
  if (!THREE || !host) return;

  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  const smooth = value => value * value * (3 - 2 * value);
  const easeOutCubic = value => 1 - Math.pow(1 - clamp(value), 3);
  const productIds = [
    'surya-jhumka', 'tide-drop', 'gulmohar', 'paan-drop',
    'mayura-medallion', 'kamal-jhumka', 'noor-chandbali', 'leher-studs',
    'bagh-drop', 'surya-jhumka', 'tide-drop', 'gulmohar',
    'paan-drop', 'mayura-medallion', 'kamal-jhumka', 'noor-chandbali'
  ];
  const CASE_BASE_HEIGHT = 1.06;
  const BOX_REST_Y = -0.59;
  const SAURA_PLUM = 0x4a1922;
  // Linear-space value: r128 treats hex as linear, so sRGB output lifts it to the maroon of the gift photo.
  const SAURA_PLUM_LIT = 0x140305;

  let renderer;
  let scene;
  let camera;
  let showcaseRoot;
  let boxRoot;
  let platformGroup;
  let platformMaterials = [];
  let outerBase;
  let lidPivot;
  let tierPivots = [];
  let earringPairs = [];
  let currentProgress = 0;
  let targetProgress = 0;
  let pointerDown = false;
  let pointerMoved = false;
  let pointerStart = { x: 0, y: 0 };
  let orbit = { x: 0, y: 0 };
  let orbitTarget = { x: 0, y: 0 };
  let hoveredPair = null;
  let selectedDesign = null;
  let page = 0;
  const PAGES = 3;
  let introStartedAt = 0;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const clock = new THREE.Clock();

  const easeOutBounce = value => {
    const n = 7.5625;
    const d = 2.75;
    let t = clamp(value);
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) { t -= 1.5 / d; return n * t * t + 0.75; }
    if (t < 2.5 / d) { t -= 2.25 / d; return n * t * t + 0.9375; }
    t -= 2.625 / d;
    return n * t * t + 0.984375;
  };

  const roundedRect = (width, height, radius) => {
    const shape = new THREE.Shape();
    const x = -width / 2;
    const y = -height / 2;
    const r = Math.min(radius, width / 2, height / 2);
    shape.moveTo(x + r, y);
    shape.lineTo(x + width - r, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + r);
    shape.lineTo(x + width, y + height - r);
    shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    shape.lineTo(x + r, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - r);
    shape.lineTo(x, y + r);
    shape.quadraticCurveTo(x, y, x + r, y);
    return shape;
  };

  const roundedBox = (width, height, depth, radius, bevel = 0.025) => {
    const shape = roundedRect(width - bevel * 2, height - bevel * 2, Math.max(0.01, radius - bevel));
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.01, depth - bevel * 2),
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: bevel,
      bevelThickness: bevel,
      curveSegments: 12
    });
    geometry.center();
    return geometry;
  };

  const roundedFrame = (width, height, wall, radius, depth, bevel = 0.025) => {
    const shape = roundedRect(width - bevel * 2, height - bevel * 2, Math.max(0.02, radius - bevel));
    shape.holes.push(roundedRect(width - wall * 2, height - wall * 2, Math.max(0.02, radius - wall * 0.7)));
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.02, depth - bevel * 2),
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: bevel,
      bevelThickness: bevel,
      curveSegments: 12
    });
    geometry.center();
    return geometry;
  };

  const makeVelvetTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 192;
    const context = canvas.getContext('2d');
    const image = context.createImageData(192, 192);
    for (let index = 0; index < image.data.length; index += 4) {
      const value = 104 + Math.floor(Math.random() * 54);
      image.data[index] = value;
      image.data[index + 1] = value;
      image.data[index + 2] = value;
      image.data[index + 3] = 255;
    }
    context.putImageData(image, 0, 0);
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(7, 7);
    if (renderer) texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
  };

  const makeLogoTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 384;
    const context = canvas.getContext('2d');
    const pad = 28;
    const notch = 25;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = '#edcd83';
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(pad + notch, pad);
    context.lineTo(1024 - pad - notch, pad);
    context.quadraticCurveTo(1024 - pad, pad, 1024 - pad, pad + notch);
    context.lineTo(1024 - pad, 384 - pad - notch);
    context.quadraticCurveTo(1024 - pad, 384 - pad, 1024 - pad - notch, 384 - pad);
    context.lineTo(pad + notch, 384 - pad);
    context.quadraticCurveTo(pad, 384 - pad, pad, 384 - pad - notch);
    context.lineTo(pad, pad + notch);
    context.quadraticCurveTo(pad, pad, pad + notch, pad);
    context.closePath();
    context.stroke();
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = renderer ? renderer.capabilities.getMaxAnisotropy() : 8;
    const mark = new Image();
    mark.onload = () => {
      // tint the cream wordmark gold, then stamp it centred inside the frame
      const tint = document.createElement('canvas');
      tint.width = mark.width;
      tint.height = mark.height;
      const t = tint.getContext('2d');
      t.drawImage(mark, 0, 0);
      t.globalCompositeOperation = 'source-in';
      t.fillStyle = '#f0d28e';
      t.fillRect(0, 0, tint.width, tint.height);
      // Keep the authentic wordmark fully between the two satin straps.
      const w = 560;
      const h = w * mark.height / mark.width;
      context.drawImage(tint, 512 - w / 2, 192 - h / 2, w, h);
      texture.needsUpdate = true;
    };
    mark.src = 'images/saura-wordmark.png';
    return texture;
  };

  const makeRibbonTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    const context = canvas.getContext('2d');
    context.fillStyle = '#d8bd8a';
    context.fillRect(0, 0, 96, 96);
    context.strokeStyle = 'rgba(255,245,217,.42)';
    context.lineWidth = 1;
    for (let offset = -96; offset < 192; offset += 7) {
      context.beginPath();
      context.moveTo(offset, 0);
      context.lineTo(offset + 96, 96);
      context.stroke();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1.2, 5);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  };

  const makeContactShadowTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const context = canvas.getContext('2d');
    const gradient = context.createRadialGradient(128, 128, 18, 128, 128, 120);
    gradient.addColorStop(0, 'rgba(0,0,0,.62)');
    gradient.addColorStop(0.42, 'rgba(0,0,0,.3)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
  };

  const materials = {};
  const createMaterials = () => {
    const velvetTexture = makeVelvetTexture();
    materials.velvet = new THREE.MeshStandardMaterial({ color: SAURA_PLUM_LIT, emissive: SAURA_PLUM, emissiveIntensity: 0.065, roughness: 0.9, metalness: 0.01, bumpMap: velvetTexture, bumpScale: 0.008 });
    materials.darkVelvet = new THREE.MeshStandardMaterial({ color: 0x090102, emissive: 0x2c0f14, emissiveIntensity: 0.045, roughness: 0.94, metalness: 0.01, bumpMap: velvetTexture, bumpScale: 0.006 });
    materials.hinge = new THREE.MeshStandardMaterial({ color: 0x200a0e, roughness: 0.9, metalness: 0.05 });
    materials.cream = new THREE.MeshStandardMaterial({ color: 0xf4eee4, roughness: 0.82, metalness: 0.02 });
    materials.card = new THREE.MeshStandardMaterial({ color: 0xfbf8f3, roughness: 0.65, metalness: 0.02 });
    materials.gold = new THREE.MeshStandardMaterial({ color: 0xe4be73, roughness: 0.28, metalness: 0.85 });
    materials.silver = new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.25, metalness: 0.88 });
    materials.ribbon = new THREE.MeshStandardMaterial({ color: 0xe6d4b5, roughness: 0.42, metalness: 0.18 });
    materials.ruby = new THREE.MeshStandardMaterial({ color: 0xa51e49, roughness: 0.2, metalness: 0.08 });
    materials.emerald = new THREE.MeshStandardMaterial({ color: 0x176b55, roughness: 0.2, metalness: 0.08 });
    materials.pearl = new THREE.MeshStandardMaterial({ color: 0xfffbf1, roughness: 0.2, metalness: 0.14 });
    materials.logo = new THREE.MeshStandardMaterial({ map: makeLogoTexture(), transparent: true, roughness: 0.28, metalness: 0.7, depthWrite: false });
  };

  const shadowed = mesh => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  // Each page shows 12 new designs; 13 shifts shape, metal and gem together.
  const fillPair = (pair, index) => {
    pair.traverse(child => child.geometry?.dispose());
    pair.clear();
    const design = index + page * 13;
    pair.userData = { isEarringPair: true, index, design, id: productIds[design % productIds.length], variant: design % 5 };
    buildDesign(pair, design);
  };

  const makeEarringPair = index => {
    const pair = new THREE.Group();
    fillPair(pair, index);
    earringPairs.push(pair);
    return pair;
  };

  const buildDesign = (pair, index) => {
    const metal = index % 4 === 1 ? materials.gold : materials.silver;
    const accent = [materials.ruby, materials.emerald, materials.pearl][index % 3];

    [-0.2, 0.2].forEach(offsetX => {
      const single = new THREE.Group();
      single.position.set(offsetX, 0.035, 0.062);
      const stud = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.026, 18), metal));
      stud.rotation.x = Math.PI / 2;
      stud.position.y = 0.145;
      single.add(stud);
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.033, 12, 10), accent);
      gem.position.set(0, 0.145, 0.018);
      single.add(gem);

      if (index % 2 === 0) {
        const dome = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.09, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), metal));
        dome.position.y = -0.015;
        single.add(dome);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 22), metal);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = -0.015;
        single.add(rim);
        for (let beadIndex = -2; beadIndex <= 2; beadIndex += 1) {
          const bead = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), materials.pearl);
          bead.position.set(beadIndex * 0.035, -0.055, 0.025);
          single.add(bead);
        }
      } else {
        const hoop = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.018, 10, 24), metal));
        hoop.position.y = -0.03;
        single.add(hoop);
        const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.038, 0), accent);
        drop.position.y = -0.03;
        single.add(drop);
        for (let beadIndex = -2; beadIndex <= 2; beadIndex += 1) {
          const bead = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), metal);
          bead.position.set(beadIndex * 0.037, -0.15 + Math.abs(beadIndex) * 0.012, 0);
          single.add(bead);
        }
      }
      pair.add(single);
    });
  };

  const buildBox = () => {
    showcaseRoot = new THREE.Group();
    scene.add(showcaseRoot);
    boxRoot = new THREE.Group();
    boxRoot.position.y = -0.5;
    showcaseRoot.add(boxRoot);

    const tierWidth = 4.46;
    const tierHeight = 0.98;
    const tierDepth = 0.24;
    const wall = 0.13;
    const radius = 0.17;
    const caseWidth = 4.76;
    const caseDepth = 1.32;
    const caseHeight = CASE_BASE_HEIGHT;

    outerBase = new THREE.Group();
    const baseWallGeometry = roundedFrame(caseWidth, caseDepth, 0.12, 0.22, caseHeight, 0.035);
    baseWallGeometry.rotateX(Math.PI / 2);
    const baseWalls = shadowed(new THREE.Mesh(baseWallGeometry, materials.velvet));
    baseWalls.position.y = caseHeight * 0.5;
    outerBase.add(baseWalls);
    const floorGeometry = roundedBox(caseWidth - 0.06, caseDepth - 0.06, 0.1, 0.2, 0.025);
    floorGeometry.rotateX(Math.PI / 2);
    const floor = shadowed(new THREE.Mesh(floorGeometry, materials.velvet));
    floor.position.y = 0.05;
    outerBase.add(floor);
    [-1.35, 1.35].forEach(x => {
      const snap = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 18), materials.silver);
      snap.rotation.x = Math.PI / 2;
      snap.position.set(x, caseHeight * 0.62, caseDepth * 0.5 + 0.025);
      outerBase.add(snap);
    });
    // Logo on the front wall, between the two satin straps.
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.8 * 1024 / 384, 0.8), materials.logo);
    logo.position.set(0, caseHeight * 0.5, caseDepth * 0.5 + 0.006);
    outerBase.add(logo);
    boxRoot.add(outerBase);

    for (let tierIndex = 0; tierIndex < 4; tierIndex += 1) {
      const pivot = new THREE.Group();
      const tier = new THREE.Group();
      const frame = shadowed(new THREE.Mesh(roundedFrame(tierWidth, tierHeight, wall, radius, tierDepth, 0.028), materials.velvet));
      tier.add(frame);
      const back = shadowed(new THREE.Mesh(roundedBox(tierWidth - 0.1, tierHeight - 0.1, 0.04, 0.14, 0.012), materials.darkVelvet));
      back.position.z = -tierDepth * 0.44;
      tier.add(back);
      const pad = shadowed(new THREE.Mesh(roundedBox(tierWidth - wall * 2.1, tierHeight - wall * 2.1, 0.05, 0.09, 0.015), materials.cream));
      pad.position.z = -0.05;
      tier.add(pad);

      if (tierIndex < 3) {
        const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, tierWidth * 0.92, 12), materials.hinge);
        hinge.rotation.z = Math.PI / 2;
        hinge.position.set(0, -tierHeight * 0.5 - 0.015, 0);
        tier.add(hinge);
      }

      for (let slotIndex = 0; slotIndex < 4; slotIndex += 1) {
        const card = new THREE.Group();
        card.position.set(-1.515 + slotIndex * 1.01, 0, -0.01);
        const cushion = shadowed(new THREE.Mesh(roundedBox(0.93, 0.68, 0.04, 0.085, 0.015), materials.card));
        card.add(cushion);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.012, 0.046), materials.gold);
        trim.position.y = 0.232;
        card.add(trim);
        const earrings = makeEarringPair(tierIndex * 4 + slotIndex);
        earrings.scale.set(0.92, 0.92, 0.72);
        card.add(earrings);
        tier.add(card);
      }

      if (tierIndex === 0) {
        [-1.35, 1.35].forEach(x => {
          const tab = shadowed(new THREE.Mesh(roundedBox(0.3, 0.36, 0.045, 0.13, 0.012), materials.velvet));
          tab.position.set(x, tierHeight * 0.5 + 0.05, 0.01);
          tier.add(tab);
          const snap = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.024, 18), materials.gold);
          snap.rotation.x = Math.PI / 2;
          snap.position.set(x, tierHeight * 0.5 + 0.12, 0.045);
          tier.add(snap);
        });
      }

      pivot.add(tier);
      boxRoot.add(pivot);
      tierPivots.push(pivot);
    }


    lidPivot = new THREE.Group();
    lidPivot.position.set(0, caseHeight, -caseDepth * 0.5);
    const lidGeometry = roundedBox(caseWidth, caseDepth, 0.28, 0.22, 0.035);
    lidGeometry.rotateX(Math.PI / 2);
    const lid = shadowed(new THREE.Mesh(lidGeometry, materials.velvet));
    lid.position.set(0, 0.14, caseDepth * 0.5);
    lidPivot.add(lid);

    [-1.35, 1.35].forEach(x => {
      const ribbon = new THREE.Mesh(roundedBox(0.28, caseDepth + 0.05, 0.04, 0.06, 0.012), materials.ribbon);
      ribbon.rotation.x = Math.PI / 2;
      ribbon.position.set(x, 0.305, caseDepth * 0.5 + 0.01);
      lidPivot.add(ribbon);
      const frontTab = new THREE.Mesh(roundedBox(0.28, 0.56, 0.04, 0.08, 0.012), materials.ribbon);
      frontTab.position.set(x, -0.08, caseDepth + 0.02);
      lidPivot.add(frontTab);
    });
    boxRoot.add(lidPivot);
  };

  const updateKinematics = progress => {
    const t = smooth(progress);
    const lidPhase = smooth(clamp(t / 0.28));
    const fold = smooth(clamp((t - 0.16) / 0.84));
    const tierHeight = 0.98;

    tierPivots.forEach((pivot, index) => {
      const collapsedY = 0.23 + (3 - index) * 0.245;
      const expandedY = (1.5 - index) * (tierHeight * 0.96) + 1.65;
      const expandedZ = (index - 1.5) * 0.16;
      const arc = Math.sin(fold * Math.PI) * (0.45 + (3 - index) * 0.18);
      const zig = Math.sin(fold * Math.PI) * (index % 2 === 0 ? 0.28 : -0.28);
      const twist = Math.sin(fold * Math.PI) * (index % 2 === 0 ? -0.42 : 0.42);
      pivot.position.y = THREE.MathUtils.lerp(collapsedY, expandedY, fold) + arc;
      pivot.position.z = THREE.MathUtils.lerp(0, expandedZ, fold) + zig;
      pivot.rotation.x = THREE.MathUtils.lerp(-Math.PI * 0.5, -0.14, fold) + twist;
    });

    outerBase.position.y = 0;
    if (platformGroup) platformGroup.position.y = -0.77;
    outerBase.visible = true;
    lidPivot.rotation.x = -lidPhase * Math.PI * 0.64;
    lidPivot.position.y = CASE_BASE_HEIGHT;
    lidPivot.visible = true;
  };

  const findPair = object => {
    let target = object;
    while (target && target !== boxRoot) {
      if (target.userData?.isEarringPair) return target;
      target = target.parent;
    }
    return null;
  };

  const pick = event => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(earringPairs.filter(pair => pair.userData.design !== selectedDesign), true)[0];
    return hit ? findPair(hit.object) : null;
  };

  const selectPair = pair => {
    if (!pair) return;
    selectedDesign = pair.userData.design;
    window.dispatchEvent(new CustomEvent('saura-earring-selected', {
      detail: { id: pair.userData.id, variant: pair.userData.variant, index: pair.userData.index }
    }));
  };

  const attachPointerControls = () => {
    host.addEventListener('pointerdown', event => {
      pointerDown = true;
      pointerMoved = false;
      pointerStart = { x: event.clientX, y: event.clientY };
      host.setPointerCapture?.(event.pointerId);
    });
    host.addEventListener('pointermove', event => {
      if (pointerDown) {
        const dx = event.clientX - pointerStart.x;
        const dy = event.clientY - pointerStart.y;
        if (Math.abs(dx) > 4) pointerMoved = true;
        orbitTarget.y += dx * 0.0045;
        orbitTarget.x = clamp(orbitTarget.x - dy * 0.003, -0.08, 0.48);
        pointerStart = { x: event.clientX, y: event.clientY };
        return;
      }
      const pair = pick(event);
      hoveredPair = pair;
      host.style.cursor = pair ? 'pointer' : 'grab';
    });
    host.addEventListener('pointerup', event => {
      if (!pointerMoved) selectPair(pick(event));
      pointerDown = false;
      host.releasePointerCapture?.(event.pointerId);
    });
    host.addEventListener('pointercancel', () => { pointerDown = false; });
    host.addEventListener('pointerleave', () => { hoveredPair = null; if (!pointerDown) host.style.cursor = 'grab'; });
  };

  const resize = () => {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    camera.aspect = width / height;
    camera.fov = window.innerWidth < 650 ? 48 : 40;
    camera.position.set(0, 1.35, window.innerWidth < 650 ? 11.2 : 10.6);
    camera.updateProjectionMatrix();
  };

  let onScreen = true;
  const render = () => {
    const delta = Math.min(clock.getDelta(), 0.04);
    if (!onScreen) return; // below the hero the GPU rests
    currentProgress += (targetProgress - currentProgress) * Math.min(1, delta * 8.5);
    updateKinematics(currentProgress);
    orbit.x += (orbitTarget.x - orbit.x) * Math.min(1, delta * 7);
    orbit.y += (orbitTarget.y - orbit.y) * Math.min(1, delta * 7);
    const introSeconds = introStartedAt ? Math.max(0, (performance.now() - introStartedAt) / 1000) : 0;
    const dropProgress = introStartedAt ? clamp(introSeconds / 1.25) : 0;
    const introEase = easeOutCubic(dropProgress);
    const dropOffset = (1 - introEase) * 4.6;
    const scrollTurn = window.innerWidth < 700 ? -0.3 : THREE.MathUtils.lerp(-0.24, -0.18, smooth(currentProgress));
    const introTurn = THREE.MathUtils.lerp(-0.31, 0, introEase);
    const scrollPitch = THREE.MathUtils.lerp(0.22, 0.08, smooth(currentProgress));
    const settledScale = window.innerWidth < 650 ? 0.68 : 1;
    boxRoot.scale.setScalar(settledScale * THREE.MathUtils.lerp(0.86, 1, introEase));
    boxRoot.position.y = THREE.MathUtils.lerp(-0.5, BOX_REST_Y, smooth(currentProgress)) + dropOffset;
    boxRoot.rotation.x = THREE.MathUtils.lerp(0.28, scrollPitch, introEase);
    boxRoot.rotation.y = orbit.y + scrollTurn + introTurn;
    showcaseRoot.rotation.y = 0;
    // The reference gives the settled case one quiet lid peek, then closes it again.
    const peekTime = clamp((introSeconds - 1.2) / 1.1);
    const lidPeek = currentProgress < 0.025 ? Math.sin(peekTime * Math.PI) * 0.14 : 0;
    if (lidPeek > 0) lidPivot.rotation.x = -lidPeek * (Math.PI * 0.64);
    // The turntable belongs to the shifted showcase only, never the centered hero.
    const platformReveal = smooth(clamp((currentProgress - 0.08) / 0.18));
    if (platformGroup) {
      platformGroup.visible = platformReveal > 0.005;
      platformGroup.scale.setScalar(THREE.MathUtils.lerp(0.9, 1, platformReveal) * (window.innerWidth < 700 ? 0.6 : 1));
      platformGroup.position.y = THREE.MathUtils.lerp(-0.84, -0.77, platformReveal);
      platformMaterials.forEach(material => { material.opacity = material.userData.baseOpacity * platformReveal; });
    }
    earringPairs.forEach(pair => {
      // The chosen pair leaves the box for the model; paging pairs shrink out and back in.
      const targetScale = pair.userData.design === selectedDesign || pair.userData.paging ? 0 : pair === hoveredPair ? 1.08 : 1;
      const baseX = 0.92;
      const baseY = 0.92;
      const baseZ = 0.72;
      pair.scale.x += (baseX * targetScale - pair.scale.x) * 0.16;
      pair.scale.y += (baseY * targetScale - pair.scale.y) * 0.16;
      pair.scale.z += (baseZ * targetScale - pair.scale.z) * 0.16;
    });
    const cameraTargetY = THREE.MathUtils.lerp(0.55, 1.55, currentProgress);
    const cameraRadius = window.innerWidth < 650 ? 11.2 : 10.6;
    const baseElevation = Math.atan2(1.35 - cameraTargetY, cameraRadius);
    const cameraElevation = clamp(baseElevation + orbit.x, -0.05, 0.58);
    camera.position.set(0, cameraTargetY + Math.sin(cameraElevation) * cameraRadius, Math.cos(cameraElevation) * cameraRadius);
    camera.lookAt(0, cameraTargetY, 0);
    renderer.render(scene, camera);
  };

  const init = () => {
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.setAttribute('aria-label', 'Drag to rotate the SAURA case. Select any earring pair to try it on.');
      renderer.domElement.tabIndex = 0;
      host.prepend(renderer.domElement);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
      scene.add(new THREE.AmbientLight(0xfffaff, 0.62));
      const key = new THREE.DirectionalLight(0xfffbf5, 1.2);
      key.position.set(5, 8, 7);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.bias = -0.0004;
      key.shadow.radius = 4;
      key.shadow.camera.left = -7;
      key.shadow.camera.right = 7;
      key.shadow.camera.top = 7;
      key.shadow.camera.bottom = -7;
      key.shadow.camera.near = 0.5;
      key.shadow.camera.far = 24;
      key.shadow.camera.updateProjectionMatrix();
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xfde5e7, 0.38);
      fill.position.set(-6, 4, 4);
      scene.add(fill);
      const rim = new THREE.DirectionalLight(0xf6cf86, 0.58);
      rim.position.set(0, 5, -6);
      scene.add(rim);

      // soft studio environment so gold/silver/clearcoat have something to reflect
      const studio = new THREE.Scene();
      studio.background = new THREE.Color(SAURA_PLUM);
      [[0, 8, 0, 14, 0.2, 14, 4], [-9, 3, 2, 0.2, 7, 10, 2.2], [9, 2, -3, 0.2, 6, 8, 1.6], [0, 3, 9, 12, 5, 0.2, 1.4]].forEach(([x, y, z, w, h, d, k]) => {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.98, 0.96).multiplyScalar(k * 0.3) }));
        panel.position.set(x, y, z);
        studio.add(panel);
      });
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(studio, 0.04).texture;
      pmrem.dispose();

      createMaterials();
      [materials.velvet, materials.darkVelvet].forEach(m => { m.envMapIntensity = 0.25; });
      buildBox();

      // Round display platform: a real shadow receiver that turns with the presentation.
      platformGroup = new THREE.Group();
      const platform = new THREE.Mesh(
        new THREE.CylinderGeometry(3.3, 3.38, 0.1, 96),
        new THREE.MeshPhysicalMaterial({ color: 0x0c0203, roughness: 0.94, metalness: 0.01, clearcoat: 0.06, clearcoatRoughness: 0.9 })
      );
      platform.position.y = 0;
      platform.receiveShadow = true;
      platformGroup.add(platform);
      const skirt = new THREE.Mesh(
        new THREE.CylinderGeometry(3.38, 3.22, 0.22, 96, 1, true),
        new THREE.MeshStandardMaterial({ color: 0x060102, roughness: 0.98, metalness: 0.01 })
      );
      skirt.position.y = -0.16;
      skirt.receiveShadow = true;
      platformGroup.add(skirt);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(3.32, 0.014, 12, 120),
        new THREE.MeshStandardMaterial({ color: 0xe0b968, roughness: 0.3, metalness: 0.85 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.052;
      platformGroup.add(ring);
      const contactShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(5.5, 2.65),
        new THREE.MeshBasicMaterial({ map: makeContactShadowTexture(), transparent: true, opacity: 0.82, depthWrite: false })
      );
      contactShadow.rotation.x = -Math.PI / 2;
      contactShadow.position.y = 0.056;
      platformGroup.add(contactShadow);
      const inlay = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.012, 0.025),
        new THREE.MeshStandardMaterial({ color: 0xe0b968, roughness: 0.28, metalness: 0.88 })
      );
      inlay.position.set(0, 0.058, 2.9);
      inlay.receiveShadow = true;
      platformGroup.add(inlay);
      platformGroup.position.y = -0.77;
      platformMaterials = [];
      platformGroup.traverse(object => {
        if (!object.material) return;
        object.material.transparent = true;
        object.material.userData.baseOpacity = object.material.opacity;
        object.material.opacity = 0;
        platformMaterials.push(object.material);
      });
      platformGroup.visible = false;
      showcaseRoot.add(platformGroup);
      targetProgress = clamp(((window.sauraCaseProgress || 0) - 0.055) / 0.82);
      currentProgress = targetProgress;
      updateKinematics(currentProgress);
      attachPointerControls();
      resize();
      new ResizeObserver(resize).observe(host);
      renderer.setAnimationLoop(render);
      new IntersectionObserver(es => { onScreen = es[es.length - 1].isIntersecting; }).observe(host);
      document.documentElement.classList.add('webgl-box-ready');
      window.dispatchEvent(new CustomEvent('saura-box-ready'));
    } catch (error) {
      console.warn('SAURA 3D case could not start; using the styled fallback case.', error);
    }
  };

  window.SauraBox3D = {
    startIntro() {
      if (!introStartedAt) introStartedAt = performance.now();
    },
    setProgress(pageProgress) {
      targetProgress = clamp((pageProgress - 0.055) / 0.82);
    },
    page(step) {
      page = (page + step + PAGES) % PAGES;
      earringPairs.forEach((pair, i) => {
        setTimeout(() => { pair.userData.paging = true; }, i * 35);
        setTimeout(() => fillPair(pair, pair.userData.index), i * 35 + 260);
      });
    },
    clear() {
      selectedDesign = null;
    }
  };

  init();
})();
