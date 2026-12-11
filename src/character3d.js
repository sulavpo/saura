/* SAURA procedural character — a transparent, image-free WebGL try-on figure. */
(() => {
  const host = document.getElementById('modelDrop');
  if (!host || !window.THREE) return;

  const T = window.THREE;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(28, 1, .1, 50);
  camera.position.set(0, 1.55, 10.15);
  camera.lookAt(0, 1.38, 0);

  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.prepend(renderer.domElement);

  const mats = {
    skin: new T.MeshPhysicalMaterial({ color: 0xb96f4f, roughness: .7, metalness: 0, clearcoat: .08, clearcoatRoughness: .7 }),
    skinLight: new T.MeshStandardMaterial({ color: 0xd18a68, roughness: .74 }),
    hair: new T.MeshStandardMaterial({ color: 0x160d11, roughness: .55, metalness: .02 }),
    hairGlow: new T.MeshStandardMaterial({ color: 0x38211f, roughness: .5 }),
    ivory: new T.MeshPhysicalMaterial({ color: 0xf3eadb, roughness: .76, sheen: .7, sheenColor: new T.Color(0xe4cfaa), side: T.DoubleSide }),
    goldCloth: new T.MeshStandardMaterial({ color: 0xc9a663, roughness: .45, metalness: .35 }),
    eyeWhite: new T.MeshPhysicalMaterial({ color: 0xf7eee6, roughness: .5, clearcoat: .25 }),
    iris: new T.MeshPhysicalMaterial({ color: 0x3b241b, roughness: .28, clearcoat: .45 }),
    pupil: new T.MeshBasicMaterial({ color: 0x090606 }),
    lip: new T.MeshPhysicalMaterial({ color: 0x8b3f4b, roughness: .48, clearcoat: .28 }),
    blush: new T.MeshBasicMaterial({ color: 0xb85d62, transparent: true, opacity: .1, depthWrite: false }),
    silver: new T.MeshStandardMaterial({ color: 0xd9d6cf, roughness: .2, metalness: .9 }),
    silverDark: new T.MeshStandardMaterial({ color: 0x6f7779, roughness: .3, metalness: .82 }),
    gold: new T.MeshStandardMaterial({ color: 0xd6ad55, roughness: .24, metalness: .9 }),
    pearl: new T.MeshPhysicalMaterial({ color: 0xfff4e6, roughness: .2, metalness: .05, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.25 }),
    plum: new T.MeshStandardMaterial({ color: 0x431b39, roughness: .35, metalness: .12 }),
    teal: new T.MeshPhysicalMaterial({ color: 0x248b82, roughness: .25, metalness: .18, clearcoat: .8 }),
    ruby: new T.MeshPhysicalMaterial({ color: 0xa52b4c, roughness: .22, metalness: .1, clearcoat: 1 })
  };

  const root = new T.Group();
  root.position.y = -.18;
  scene.add(root);

  const mesh = (geometry, material, parent = root, position, scale, rotation) => {
    const m = new T.Mesh(geometry, material);
    if (position) m.position.set(...position);
    if (scale) m.scale.set(...scale);
    if (rotation) m.rotation.set(...rotation);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // Bust and sari — real geometry, not a rectangular portrait crop.
  const body = new T.Group();
  root.add(body);
  mesh(new T.SphereGeometry(1, 48, 32), mats.skin, body, [0, .62, 0], [1.34, 1.15, .58]);
  mesh(new T.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, Math.PI * .56), mats.ivory, body, [0, .32, .46], [1.39, 1.02, .29], [Math.PI, 0, 0]);
  mesh(new T.CylinderGeometry(.3, .38, .72, 32), mats.skin, body, [0, 1.53, 0], [1, 1, .9]);

  // Sculpted sari drape across the right shoulder and torso.
  const drapeCurve = new T.CatmullRomCurve3([
    new T.Vector3(-1.15, .05, .62), new T.Vector3(-.5, .4, .72),
    new T.Vector3(.1, .77, .73), new T.Vector3(.77, 1.05, .65), new T.Vector3(1.13, 1.15, .4)
  ]);
  mesh(new T.TubeGeometry(drapeCurve, 48, .17, 12, false), mats.ivory, body);
  const borderCurve = new T.CatmullRomCurve3([
    new T.Vector3(-1.18, .12, .8), new T.Vector3(-.48, .49, .87),
    new T.Vector3(.14, .83, .85), new T.Vector3(.82, 1.15, .72), new T.Vector3(1.15, 1.2, .47)
  ]);
  mesh(new T.TubeGeometry(borderCurve, 48, .026, 8, false), mats.goldCloth, body);

  // Arms, elbows, hands and fingers. The right arm performs the selection gesture.
  const makeArm = side => {
    const shoulder = new T.Group();
    shoulder.position.set(side * 1.05, 1.08, -.02);
    body.add(shoulder);
    mesh(new T.SphereGeometry(.27, 28, 20), mats.skin, shoulder, [0, 0, 0], [1, .92, .9]);
    mesh(new T.CylinderGeometry(.205, .18, .95, 24), mats.skin, shoulder, [0, -.48, 0], [1, 1, .9]);
    const elbow = new T.Group();
    elbow.position.y = -.93;
    shoulder.add(elbow);
    mesh(new T.SphereGeometry(.19, 24, 18), mats.skin, elbow);
    mesh(new T.CylinderGeometry(.18, .14, .88, 24), mats.skin, elbow, [0, -.43, 0], [1, 1, .9]);
    const hand = new T.Group();
    hand.position.set(0, -.9, 0);
    elbow.add(hand);
    mesh(new T.SphereGeometry(.22, 28, 20), mats.skinLight, hand, [0, -.08, .01], [.72, 1.25, .52]);
    for (let i = 0; i < 4; i++) {
      mesh(new T.CylinderGeometry(.024, .018, .29 - i * .018, 10), mats.skinLight, hand,
        [(-.075 + i * .05), -.29, .015], [.9, 1, .82], [0, 0, (i - 1.5) * .035]);
    }
    shoulder.rotation.z = side * -.08;
    elbow.rotation.z = side * .06;
    return { shoulder, elbow, hand, side };
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Head hierarchy so the face, eyes, ears and earrings move together.
  const head = new T.Group();
  head.position.set(0, 2.48, .03);
  root.add(head);
  mesh(new T.SphereGeometry(1, 64, 48), mats.skin, head, [0, .02, 0], [.72, .91, .64]);
  mesh(new T.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, 1.48), mats.hair, head, [0, .18, -.025], [.755, .93, .665]);
  mesh(new T.SphereGeometry(.36, 36, 24), mats.hair, head, [0, .39, -.59], [1.12, 1.05, .74]);
  mesh(new T.SphereGeometry(.27, 28, 20), mats.hairGlow, head, [-.62, .12, -.22], [.82, 1.45, .72], [0, 0, -.12]);
  mesh(new T.SphereGeometry(.27, 28, 20), mats.hairGlow, head, [.62, .12, -.22], [.82, 1.45, .72], [0, 0, .12]);
  mesh(new T.SphereGeometry(.2, 28, 20), mats.skin, head, [-.72, -.02, -.02], [.52, .9, .36]);
  mesh(new T.SphereGeometry(.2, 28, 20), mats.skin, head, [.72, -.02, -.02], [.52, .9, .36]);

  const eyes = [];
  [-1, 1].forEach(side => {
    const eye = new T.Group();
    eye.position.set(side * .255, .08, .585);
    head.add(eye);
    mesh(new T.SphereGeometry(.13, 32, 20), mats.eyeWhite, eye, [0, 0, 0], [1.25, .72, .34]);
    const gaze = new T.Group();
    gaze.position.z = .046;
    eye.add(gaze);
    mesh(new T.SphereGeometry(.068, 24, 18), mats.iris, gaze, [0, 0, 0], [1, 1, .42]);
    mesh(new T.SphereGeometry(.031, 20, 14), mats.pupil, gaze, [0, 0, .026], [1, 1, .38]);
    mesh(new T.SphereGeometry(.014, 12, 8), new T.MeshBasicMaterial({ color: 0xffffff }), gaze, [-.019, .021, .043]);
    eyes.push({ eye, gaze });
  });

  const faceTube = (points, radius, material) => {
    const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
    return mesh(new T.TubeGeometry(curve, 28, radius, 8, false), material, head);
  };
  faceTube([[-.39,.255,.594],[-.26,.29,.63],[-.13,.255,.612]], .014, mats.hair);
  faceTube([[.13,.255,.612],[.26,.29,.63],[.39,.255,.594]], .014, mats.hair);
  mesh(new T.ConeGeometry(.074, .34, 24), mats.skinLight, head, [0, -.105, .645], [1, 1, .75], [Math.PI * .5, 0, 0]);
  mesh(new T.SphereGeometry(.055, 24, 16), mats.skinLight, head, [0, -.22, .672], [1.15, .6, .52]);
  mesh(new T.SphereGeometry(.11, 24, 16), mats.blush, head, [-.39, -.21, .601], [1.4, .62, .22]);
  mesh(new T.SphereGeometry(.11, 24, 16), mats.blush, head, [.39, -.21, .601], [1.4, .62, .22]);

  const neutralLip = faceTube([[-.18,-.42,.595],[0,-.435,.635],[.18,-.42,.595]], .023, mats.lip);
  const smileMaterial = mats.lip.clone();
  smileMaterial.transparent = true;
  smileMaterial.opacity = 0;
  const smileLip = faceTube([[-.2,-.4,.594],[0,-.49,.64],[.2,-.4,.594]], .025, smileMaterial);
  neutralLip.material = mats.lip.clone();
  neutralLip.material.transparent = true;

  // Subtle necklace helps the character read as a dimensional person from a distance.
  const necklace = new T.Group();
  root.add(necklace);
  for (let i = 0; i < 17; i++) {
    const a = Math.PI * (.12 + .76 * i / 16);
    mesh(new T.SphereGeometry(.035, 14, 10), mats.gold, necklace,
      [Math.cos(a) * .56, 1.42 - Math.sin(a) * .34, .55]);
  }

  const earringsAnchor = new T.Group();
  head.add(earringsAnchor);
  let activePair = null;
  const retiring = [];
  const gemFor = id => {
    if (/gulmohar|kamal|tide/.test(id || '')) return mats.ruby;
    if (/mayura|paan|bagh/.test(id || '')) return mats.teal;
    return mats.plum;
  };

  const buildEarring = (side, variant, id) => {
    const g = new T.Group();
    g.position.set(side * .77, -.1, .13);
    g.userData.side = side;
    g.userData.swing = 1;
    const metal = variant % 3 === 1 ? mats.gold : mats.silver;
    const gem = gemFor(id);
    mesh(new T.SphereGeometry(.075, 28, 20), variant === 2 ? mats.pearl : metal, g, [0, 0, 0]);
    if (variant === 0) {
      mesh(new T.CylinderGeometry(.025, .025, .16, 12), metal, g, [0, -.12, 0]);
      mesh(new T.SphereGeometry(.18, 32, 18, 0, Math.PI * 2, 0, Math.PI * .55), mats.silverDark, g, [0, -.28, 0], [1, .78, .55], [Math.PI, 0, 0]);
      mesh(new T.TorusGeometry(.15, .018, 8, 30), metal, g, [0, -.29, .02], [1, .78, 1], [Math.PI * .5, 0, 0]);
      for (let i = -2; i <= 2; i++) mesh(new T.SphereGeometry(.025, 12, 8), mats.silver, g, [i * .055, -.405 + Math.abs(i) * .008, 0]);
    } else if (variant === 1) {
      mesh(new T.TorusGeometry(.12, .025, 10, 34), metal, g, [0, -.18, 0]);
      mesh(new T.OctahedronGeometry(.105, 1), gem, g, [0, -.18, 0], [.7, 1, .5], [0, 0, Math.PI * .25]);
      mesh(new T.SphereGeometry(.045, 16, 12), metal, g, [0, -.35, 0]);
    } else if (variant === 2) {
      for (let i = 0; i < 4; i++) mesh(new T.SphereGeometry(.055 - i * .006, 20, 14), mats.pearl, g, [0, -.12 - i * .1, 0]);
    } else if (variant === 3) {
      mesh(new T.TorusGeometry(.145, .023, 10, 40, Math.PI * 1.7), metal, g, [0, -.21, 0], [1, 1.12, 1], [0, 0, -.35]);
      mesh(new T.OctahedronGeometry(.065, 1), gem, g, [0, -.19, .02], [.8, 1.2, .5], [0, 0, Math.PI * .25]);
      for (let i = 0; i < 3; i++) mesh(new T.SphereGeometry(.025, 12, 8), metal, g, [(-.07 + i * .07), -.38 + Math.abs(i - 1) * .015, 0]);
    } else {
      const heart = new T.Shape();
      heart.moveTo(0, -.11); heart.bezierCurveTo(-.22, .02, -.17, .22, 0, .12); heart.bezierCurveTo(.17, .22, .22, .02, 0, -.11);
      mesh(new T.ExtrudeGeometry(heart, { depth: .045, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }), metal, g, [0, -.23, -.02], [.7, .7, .7]);
    }
    g.scale.setScalar(.001);
    earringsAnchor.add(g);
    return g;
  };

  const select = ({ id = '', variant = 0 } = {}) => {
    if (activePair) {
      activePair.userData.retiring = true;
      retiring.push(activePair);
    }
    const pair = new T.Group();
    pair.userData.birth = performance.now();
    pair.userData.scale = .001;
    pair.userData.variant = variant;
    pair.add(buildEarring(-1, variant, id), buildEarring(1, variant, id));
    earringsAnchor.add(pair);
    activePair = pair;
    expressionTarget = 1;
    reactionStart = performance.now();
    host.classList.add('has-selection');
  };

  scene.add(new T.HemisphereLight(0xffead7, 0x431b39, 2.1));
  const key = new T.DirectionalLight(0xffd8ae, 3.1);
  key.position.set(-3.5, 6, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);
  const rim = new T.DirectionalLight(0xf0ad55, 2.5);
  rim.position.set(4, 3.5, -2.2);
  scene.add(rim);
  const fill = new T.PointLight(0x7d3f76, 2.2, 12);
  fill.position.set(-3, 1.5, 3);
  scene.add(fill);

  const pointer = new T.Vector2(0, 0);
  const gaze = new T.Vector2(0, 0);
  addEventListener('pointermove', e => {
    pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  }, { passive: true });
  addEventListener('pointerleave', () => pointer.set(0, 0));

  let expression = 0;
  let expressionTarget = 0;
  let reactionStart = -10000;
  let nextBlink = performance.now() + 2500;
  let blinkStart = -10000;
  const clock = new T.Clock();

  const resize = () => {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < 280 ? 10.75 : 10.15;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(host);
  resize();

  const damp = (a, b, lambda, dt) => T.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
  const animate = () => {
    const dt = Math.min(clock.getDelta(), .05);
    const now = performance.now();
    const t = now * .001;
    gaze.x = damp(gaze.x, pointer.x, 7, dt);
    gaze.y = damp(gaze.y, pointer.y, 7, dt);
    if (!reduced) {
      head.rotation.y = damp(head.rotation.y, gaze.x * .105, 4, dt);
      head.rotation.x = damp(head.rotation.x, -gaze.y * .05, 4, dt);
      eyes.forEach(({ gaze: eyeGaze }) => {
        eyeGaze.position.x = gaze.x * .035;
        eyeGaze.position.y = gaze.y * .022;
      });
      root.position.y = -.18 + Math.sin(t * 1.05) * .012;
      body.scale.y = 1 + Math.sin(t * 1.05) * .004;
    }

    if (now > nextBlink) {
      blinkStart = now;
      nextBlink = now + 3300 + Math.random() * 2600;
    }
    const blinkT = (now - blinkStart) / 190;
    const blink = blinkT >= 0 && blinkT <= 1 ? Math.max(.06, Math.abs(blinkT * 2 - 1)) : 1;
    eyes.forEach(({ eye }) => { eye.scale.y = reduced ? 1 : blink; });

    expression = damp(expression, expressionTarget, 4.5, dt);
    neutralLip.material.opacity = 1 - expression;
    smileLip.material.opacity = expression;

    const reaction = (now - reactionStart) / 1000;
    let lift = 0;
    if (!reduced && reaction >= 0 && reaction < 3.2) {
      lift = Math.sin(Math.min(1, reaction / .72) * Math.PI * .5) * (1 - Math.max(0, reaction - 1.8) / 1.4);
      lift = Math.max(0, lift);
    }
    rightArm.shoulder.rotation.z = damp(rightArm.shoulder.rotation.z, -.08 - lift * 1.28, 8, dt);
    rightArm.shoulder.rotation.x = damp(rightArm.shoulder.rotation.x, lift * .32, 8, dt);
    rightArm.elbow.rotation.z = damp(rightArm.elbow.rotation.z, .06 - lift * .72, 8, dt);
    rightArm.hand.rotation.z = damp(rightArm.hand.rotation.z, lift * .28, 8, dt);
    leftArm.shoulder.rotation.z = -.08 + Math.sin(t * .8) * .008;

    if (activePair) {
      activePair.userData.scale = damp(activePair.userData.scale, 1, 9, dt);
      activePair.scale.setScalar(activePair.userData.scale);
      activePair.children.forEach((ear, i) => {
        ear.scale.setScalar(1);
        const age = (now - activePair.userData.birth) / 1000;
        ear.rotation.z = (i ? -1 : 1) * Math.sin(age * 9) * Math.exp(-age * 2.1) * .28 + Math.sin(t * 2.2 + i) * .012;
      });
    }
    retiring.forEach(pair => {
      pair.userData.scale = damp(pair.userData.scale || 1, .001, 12, dt);
      pair.scale.setScalar(pair.userData.scale);
      pair.rotation.y += dt * 2;
    });
    for (let i = retiring.length - 1; i >= 0; i--) {
      if ((retiring[i].userData.scale || 0) < .012) {
        earringsAnchor.remove(retiring[i]);
        retiring.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  };
  animate();

  window.SauraCharacter3D = { select };
  host.classList.add('character-ready');
  dispatchEvent(new CustomEvent('saura-character-ready'));
})();
