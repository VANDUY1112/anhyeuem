/**
 * Động cơ 3D WebGL chân thực sử dụng Three.js + PBR Materials + RoomEnvironment + HDR Bloom
 */
(() => {
  "use strict";

  const THREE = window.THREE;
  const {
    OrbitControls,
    RoomEnvironment,
    RoundedBoxGeometry,
    EffectComposer,
    RenderPass,
    UnrealBloomPass,
    OutputPass
  } = window.THREE_EXT;

  /* ==================== TẠO TEXTURE PROCEDURAL CHÂN THỰC ==================== */
  function createVelvetBumpTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const img = ctx.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = 115 + Math.floor(Math.random() * 48);
      img.data[i] = n;
      img.data[i + 1] = n;
      img.data[i + 2] = n;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);

    // Vân chần trám nhẹ tinh tế
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1.5;
    for (let k = -256; k < 512; k += 32) {
      ctx.beginPath();
      ctx.moveTo(k, 0);
      ctx.lineTo(k + 256, 256);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(k, 256);
      ctx.lineTo(k + 256, 0);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  function createPineTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0e3b27";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const len = 6 + Math.random() * 10;
      const ang = Math.PI * 0.5 + (Math.random() - 0.5) * 0.7;
      ctx.strokeStyle =
        Math.random() > 0.85
          ? "rgba(235, 245, 240, 0.45)"
          : Math.random() > 0.4
          ? "#185e3e"
          : "#0a2a1b";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createGiftTagTexture(recipientName) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 320;
    const ctx = c.getContext("2d");

    // Nền giấy kem sang trọng
    const grad = ctx.createLinearGradient(0, 0, 512, 320);
    grad.addColorStop(0, "#fffaf0");
    grad.addColorStop(1, "#f2dec0");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 320);

    // Viền vàng kim đôi
    ctx.strokeStyle = "#c8922f";
    ctx.lineWidth = 6;
    ctx.strokeRect(16, 16, 480, 288);
    ctx.strokeStyle = "rgba(200,146,47,0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, 456, 264);

    // Lỗ xỏ dây
    ctx.fillStyle = "#c8922f";
    ctx.beginPath();
    ctx.arc(54, 54, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2b0610";
    ctx.beginPath();
    ctx.arc(54, 54, 7, 0, Math.PI * 2);
    ctx.fill();

    // Chữ
    ctx.fillStyle = "#8a5614";
    ctx.font = "600 28px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GỬI TẶNG RIÊNG", 265, 108);

    ctx.fillStyle = "#7a1024";
    ctx.font = "700 66px 'Dancing Script', Georgia, serif";
    ctx.fillText(recipientName || "Em Yêu", 265, 198);

    ctx.fillStyle = "#a36c1e";
    ctx.font = "500 24px 'Be Vietnam Pro', sans-serif";
    ctx.fillText("✦ Noel & Tết Hạnh Phúc ✦", 265, 256);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function createSoftGlowSprite() {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,244,210,0.65)");
    g.addColorStop(1, "rgba(255,244,210,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    return tex;
  }

  function createMoonTexture(tint = "#e9effa") {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, 256, 256);

    // Các vùng biển trăng & miệng hố tự nhiên
    for (let i = 0; i < 45; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const r = 6 + Math.random() * 28;
      ctx.fillStyle = `rgba(95, 110, 138, ${0.06 + Math.random() * 0.12})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createHorizonPanoramaTexture(kind) {
    const w = 2048;
    const h = 512;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, w, h);

    // Lớp núi xa mờ sương
    ctx.fillStyle = kind === "tet" ? "rgba(26, 7, 16, 0.88)" : "rgba(10, 20, 42, 0.92)";
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 24) {
      const t = (x / w) * Math.PI * 2;
      const ridge =
        h * 0.56 -
        Math.sin(t * 4) * 42 -
        Math.cos(t * 7 + 1.1) * 28 -
        Math.sin(t * 13) * 14;
      ctx.lineTo(x, ridge);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    if (kind === "christmas") {
      // Hàng rừng thông dày tự nhiên & ánh đèn nhà gỗ xa xa
      ctx.fillStyle = "#061121";
      ctx.fillRect(0, h * 0.72, w, h * 0.28);
      for (let x = 0; x < w; x += 14) {
        const treeH = 38 + ((Math.sin(x * 0.09) * 0.5 + 0.5) * 65);
        const baseY = h * 0.75;
        ctx.fillStyle = x % 28 === 0 ? "#061423" : "#081a2d";
        ctx.beginPath();
        ctx.moveTo(x, baseY - treeH);
        ctx.lineTo(x - 16, baseY);
        ctx.lineTo(x + 16, baseY);
        ctx.closePath();
        ctx.fill();

        // Lớp nhánh thông chồng tầng
        for (let k = 1; k <= 3; k++) {
          const yk = baseY - treeH * (1 - k * 0.24);
          const wk = k * 7;
          ctx.beginPath();
          ctx.moveTo(x, yk - 22);
          ctx.lineTo(x - wk, yk + 8);
          ctx.lineTo(x + wk, yk + 8);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Đốm đèn cửa sổ làng tuyết xa ấm áp
      for (let i = 0; i < 28; i++) {
        const lx = (i * 73 + 25) % w;
        const ly = h * 0.7 + (i % 3) * 7;
        ctx.fillStyle = "rgba(255, 206, 120, 0.85)";
        ctx.fillRect(lx, ly, 4, 4);
      }
    } else {
      // Chân trời Tết Việt: dãy núi sương mờ, mái đình / tháp cổ ánh đèn vàng, dây đèn lồng & mặt nước phản chiếu
      ctx.fillStyle = "rgba(18, 4, 12, 0.92)";
      ctx.fillRect(0, h * 0.72, w, h * 0.28);

      // Mái đình, lầu các & tháp cổ xen kẽ cây cối quanh đường chân trời
      for (let i = 0; i < 12; i++) {
        const px = i * (w / 12) + 85;
        const py = h * 0.73;

        // Cây cổ thụ bên cạnh đình
        ctx.fillStyle = "#16050d";
        ctx.beginPath();
        ctx.arc(px - 68, py - 24, 24, 0, Math.PI * 2);
        ctx.arc(px + 68, py - 20, 20, 0, Math.PI * 2);
        ctx.fill();

        // Thân cổng / đình
        ctx.fillStyle = "#1b060f";
        ctx.fillRect(px - 40, py - 46, 80, 46);

        // Cửa sổ hắt ánh đèn lồng vàng ấm
        ctx.fillStyle = "rgba(255, 192, 92, 0.75)";
        ctx.fillRect(px - 18, py - 34, 12, 16);
        ctx.fillRect(px + 6, py - 34, 12, 16);

        // Mái cong 2 tầng
        ctx.fillStyle = "#220712";
        ctx.beginPath();
        ctx.moveTo(px - 60, py - 44);
        ctx.quadraticCurveTo(px, py - 72, px + 60, py - 44);
        ctx.lineTo(px + 42, py - 60);
        ctx.quadraticCurveTo(px, py - 92, px - 42, py - 60);
        ctx.closePath();
        ctx.fill();

        // Nếu là vị trí chẵn, thêm tầng tháp thứ 3
        if (i % 3 === 0) {
          ctx.beginPath();
          ctx.moveTo(px - 28, py - 66);
          ctx.quadraticCurveTo(px, py - 110, px + 28, py - 66);
          ctx.closePath();
          ctx.fill();
        }

        // Dây đèn lồng đỏ vàng nối giữa các mái đình
        ctx.strokeStyle = "rgba(255, 185, 92, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px + 45, py - 42);
        ctx.quadraticCurveTo(px + 85, py - 20, px + 125, py - 42);
        ctx.stroke();

        // Đèn lồng ấm hai bên mái + phản chiếu mờ dưới mặt nước
        [px - 48, px + 48, px + 85].forEach((lx, lIdx) => {
          const ly = lIdx === 2 ? py - 30 : py - 34;
          ctx.fillStyle = "rgba(255, 108, 48, 0.92)";
          ctx.beginPath();
          ctx.arc(lx, ly, 3.8, 0, Math.PI * 2);
          ctx.fill();

          const refl = ctx.createLinearGradient(lx, py + 4, lx, py + 46);
          refl.addColorStop(0, "rgba(255, 130, 56, 0.45)");
          refl.addColorStop(1, "rgba(255, 130, 56, 0)");
          ctx.fillStyle = refl;
          ctx.fillRect(lx - 2, py + 4, 4, 42);
        });
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /* ==================== LỚP SCENE 3D CHÍNH ==================== */
  class LuxuryScene3D {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.onGiftBoxClick = options.onGiftBoxClick || (() => {});
      this.mode = "intro"; // "intro" | "christmas" | "tet"
      this.clock = new THREE.Clock();

      this.width = window.innerWidth;
      this.height = window.innerHeight;

      // Orbit & tương tác kéo xoay 360° + phóng to/thu nhỏ 3D
      this.userAutoRotate = true;
      this.isUserInteracting = false;
      this.dragDist = 0;
      this.lastPointer = { x: 0, y: 0 };
      this.isOpeningBox = false;
      this.openProgress = 0;

      // Raycaster để click trực tiếp lên hộp quà 3D
      this.raycaster = new THREE.Raycaster();
      this.pointerNDC = new THREE.Vector2();

      this.initRenderer();
      this.initSceneAndLights();
      this.buildSharedTextures();
      this.buildSkyDome();
      this.buildFloorAndStars();
      this.buildXmasBackdrop();
      this.buildTetBackdrop();
      this.buildIntroGiftBox();
      this.buildChristmasTree();
      this.buildTetBlossomTree();
      this.buildWeatherAndParticles();

      this.setMode("intro");
      this.bindResize();
      this.animate();
    }

    initRenderer() {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        powerPreference: "high-performance"
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(this.width, this.height);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 0.88;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color("#050a18");
      this.scene.fog = new THREE.FogExp2("#081226", 0.018);

      this.camera = new THREE.PerspectiveCamera(42, this.width / this.height, 0.1, 120);
      this.camera.position.set(-2.6, 1.9, 5.8);

      // OrbitControls thật: xoay 360°, nghiêng góc nhìn, cuộn/chụm để zoom, kéo phải để di chuyển góc
      this.controls = new OrbitControls(this.camera, this.canvas);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.06;
      this.controls.enableZoom = true;
      this.controls.zoomSpeed = 0.95;
      this.controls.rotateSpeed = 0.85;
      this.controls.enablePan = true;
      this.controls.screenSpacePanning = false;
      this.controls.minDistance = 3.2;
      this.controls.maxDistance = 19.0;
      this.controls.minPolarAngle = 0.12;
      this.controls.maxPolarAngle = Math.PI * 0.492;
      this.controls.autoRotate = true;
      this.controls.autoRotateSpeed = 0.7;

      this.controls.addEventListener("start", () => {
        this.isUserInteracting = true;
        this.controls.autoRotate = false;
      });
      this.controls.addEventListener("end", () => {
        this.isUserInteracting = false;
        this.controls.autoRotate = this.userAutoRotate && !this.isOpeningBox;
      });

      this.canvas.addEventListener("pointerdown", (e) => {
        this.dragDist = 0;
        this.lastPointer = { x: e.clientX, y: e.clientY };
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (e.buttons === 0) return;
        this.dragDist += Math.hypot(e.clientX - this.lastPointer.x, e.clientY - this.lastPointer.y);
        this.lastPointer = { x: e.clientX, y: e.clientY };
      });
      this.canvas.addEventListener("pointerup", (e) => {
        if (this.dragDist < 8 && this.mode === "intro" && !this.isOpeningBox) {
          this.pointerNDC.x = (e.clientX / this.width) * 2 - 1;
          this.pointerNDC.y = -(e.clientY / this.height) * 2 + 1;
          this.raycaster.setFromCamera(this.pointerNDC, this.camera);
          const hits = this.raycaster.intersectObject(this.boxAssembly, true);
          if (hits.length > 0) {
            this.onGiftBoxClick();
          }
        }
      });

      // Môi trường phản chiếu PBR thật
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
      this.scene.environment = this.envRT.texture;
      this.scene.environmentIntensity = 0.34;
      pmrem.dispose();

      // HDR Bloom tinh tế: chỉ phát sáng bóng đèn/sao/lửa nến, KHÔNG làm chói nền tuyết
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(this.width, this.height),
        0.26, // strength
        0.42, // radius
        0.94  // threshold cao để không bị cháy sáng trắng
      );
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());
    }

    initSceneAndLights() {
      const hemi = new THREE.HemisphereLight("#b8cff5", "#140b18", 0.3);
      this.scene.add(hemi);

      // Đèn chính tạo bóng đổ mềm chân thực
      this.keyLight = new THREE.SpotLight("#ffe7c2", 20, 30, Math.PI * 0.28, 0.65, 1.4);
      this.keyLight.position.set(4.5, 9, 6.2);
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.set(1024, 1024);
      this.keyLight.shadow.bias = -0.0005;
      this.scene.add(this.keyLight);

      // Đèn viền tách khối 3D
      this.rimLight = new THREE.PointLight("#6db7ff", 7, 22, 1.5);
      this.rimLight.position.set(-4.8, 4.2, -4.5);
      this.scene.add(this.rimLight);

      // Đèn vàng phụ từ bên hắt nhẹ tạo chiều sâu
      this.warmFill = new THREE.PointLight("#f0be5c", 4.5, 18, 1.6);
      this.warmFill.position.set(3.2, 1.5, -2.5);
      this.scene.add(this.warmFill);
    }

    buildSharedTextures() {
      this.velvetBump = createVelvetBumpTexture();
      this.pineTex = createPineTexture();
      this.glowSprite = createSoftGlowSprite();

      // Vật liệu dùng chung
      this.matVelvetRed = new THREE.MeshPhysicalMaterial({
        color: "#8f1229",
        roughness: 0.72,
        metalness: 0.04,
        sheen: 1.0,
        sheenRoughness: 0.42,
        sheenColor: new THREE.Color("#ff7b94"),
        bumpMap: this.velvetBump,
        bumpScale: 0.018
      });

      this.matGoldSatin = new THREE.MeshPhysicalMaterial({
        color: "#f4c868",
        metalness: 0.9,
        roughness: 0.2,
        clearcoat: 0.55,
        clearcoatRoughness: 0.16
      });

      this.matGoldBright = new THREE.MeshPhysicalMaterial({
        color: "#ffd97d",
        metalness: 0.95,
        roughness: 0.14,
        emissive: new THREE.Color("#5a3b08"),
        emissiveIntensity: 0.45
      });
    }

    buildSkyDome() {
      const skyGeo = new THREE.SphereGeometry(56, 48, 32);
      this.skyUniforms = {
        uTime: { value: 0 },
        uTopColor: { value: new THREE.Color("#04091b") },
        uMidColor: { value: new THREE.Color("#0d2240") },
        uHorizonColor: { value: new THREE.Color("#1f1e38") },
        uAuroraMix: { value: 1.0 },
        uCloudMix: { value: 0.0 }
      };

      const skyMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: this.skyUniforms,
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uTopColor;
          uniform vec3 uMidColor;
          uniform vec3 uHorizonColor;
          uniform float uAuroraMix;
          uniform float uCloudMix;
          varying vec3 vWorldPos;

          void main() {
            vec3 dir = normalize(vWorldPos);
            float h = clamp(dir.y * 0.85 + 0.18, 0.0, 1.0);
            vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.42, h));
            col = mix(col, uTopColor, smoothstep(0.38, 0.95, h));

            // Cực quang đêm Giáng Sinh (Aurora Borealis)
            if (uAuroraMix > 0.01) {
              float wave1 = sin(dir.x * 5.0 + uTime * 0.35 + sin(dir.z * 3.0) * 1.4);
              float wave2 = cos(dir.z * 6.0 - uTime * 0.28 + dir.x * 2.5);
              float band = smoothstep(0.15, 0.72, h) * (1.0 - smoothstep(0.72, 0.96, h));
              float ribbon = pow(max(0.0, 0.55 + 0.45 * wave1 * wave2), 3.0) * band;
              vec3 auroraCol = mix(vec3(0.12, 0.78, 0.62), vec3(0.95, 0.82, 0.46), 0.5 + 0.5 * sin(dir.x * 2.0 + uTime * 0.2));
              col += auroraCol * ribbon * 0.42 * uAuroraMix;
            }

            // Mây xuân ánh vàng đỏ cho đêm Giao Thừa Tết
            if (uCloudMix > 0.01) {
              float c1 = sin(dir.x * 7.0 + uTime * 0.15) * cos(dir.z * 5.5 - uTime * 0.12);
              float c2 = sin(dir.y * 12.0 + c1 * 2.2);
              float cloudBand = smoothstep(0.05, 0.45, h) * (1.0 - smoothstep(0.45, 0.82, h));
              float cloudGlow = max(0.0, 0.5 + 0.5 * c1 * c2) * cloudBand;
              vec3 springGlow = mix(vec3(0.55, 0.1, 0.18), vec3(0.96, 0.72, 0.32), 0.45 + 0.45 * c1);
              col += springGlow * cloudGlow * 0.34 * uCloudMix;
            }

            gl_FragColor = vec4(col, 1.0);
          }
        `
      });

      this.skyDome = new THREE.Mesh(skyGeo, skyMat);
      this.scene.add(this.skyDome);
    }

    buildXmasBackdrop() {
      this.xmasBackdropGroup = new THREE.Group();

      // Địa hình đồi tuyết gợn sóng tự nhiên dưới ánh trăng đêm (không chói trắng)
      const terrainGeo = new THREE.PlaneGeometry(76, 76, 72, 72);
      terrainGeo.rotateX(-Math.PI / 2);
      const tPos = terrainGeo.attributes.position;
      for (let i = 0; i < tPos.count; i++) {
        const x = tPos.getX(i);
        const z = tPos.getZ(i);
        const dist = Math.hypot(x, z);
        if (dist > 3.2) {
          const factor = Math.min(1, (dist - 3.2) / 9);
          const h =
            (Math.sin(x * 0.22) * Math.cos(z * 0.2) * 1.15 +
              Math.sin(x * 0.45 + z * 0.35) * 0.35) *
            factor;
          tPos.setY(i, Math.max(-0.2, h));
        }
      }
      terrainGeo.computeVertexNormals();
      const winterPlain = new THREE.Mesh(
        terrainGeo,
        new THREE.MeshStandardMaterial({
          color: "#18253d",
          roughness: 0.92,
          metalness: 0.04
        })
      );
      winterPlain.position.y = -1.67;
      winterPlain.receiveShadow = true;
      this.xmasBackdropGroup.add(winterPlain);

      // Vòng chân trời 360° rừng thông & núi tuyết xa mờ sương
      const xmasHorizonTex = createHorizonPanoramaTexture("christmas");
      const xmasHorizon = new THREE.Mesh(
        new THREE.CylinderGeometry(40, 40, 12, 64, 1, true),
        new THREE.MeshBasicMaterial({
          map: xmasHorizonTex,
          transparent: true,
          side: THREE.BackSide,
          depthWrite: false,
          fog: true
        })
      );
      xmasHorizon.position.y = 2.1;
      this.xmasBackdropGroup.add(xmasHorizon);

      // Rừng thông 3 tầng tự nhiên quanh thung lũng tuyết (tông xanh đậm tự nhiên)
      const bgPineMat = new THREE.MeshStandardMaterial({ color: "#0a241c", roughness: 0.9 });
      const bgFrostMat = new THREE.MeshStandardMaterial({ color: "#344a6b", roughness: 0.85 });
      for (let i = 0; i < 40; i++) {
        const ang = (i / 40) * Math.PI * 2 + (i % 2) * 0.08;
        const dist = 10.5 + (i % 5) * 2.6;
        const h = 1.9 + (i % 4) * 0.75;
        const x = Math.cos(ang) * dist;
        const z = Math.sin(ang) * dist;
        const tree = new THREE.Group();
        tree.position.set(x, -1.65, z);

        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.13, h * 0.25, 6),
          new THREE.MeshStandardMaterial({ color: "#2b1712", roughness: 0.95 })
        );
        trunk.position.y = h * 0.12;
        tree.add(trunk);

        const c1 = new THREE.Mesh(new THREE.ConeGeometry(h * 0.42, h * 0.56, 9), bgPineMat);
        c1.position.y = h * 0.42;
        const c2 = new THREE.Mesh(new THREE.ConeGeometry(h * 0.33, h * 0.5, 9), bgPineMat);
        c2.position.y = h * 0.72;
        const c3 = new THREE.Mesh(new THREE.ConeGeometry(h * 0.22, h * 0.42, 9), bgPineMat);
        c3.position.y = h * 0.98;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(h * 0.14, h * 0.2, 9), bgFrostMat);
        tip.position.y = h * 1.12;
        tree.add(c1, c2, c3, tip);
        this.xmasBackdropGroup.add(tree);
      }

      // 3 ngôi nhà gỗ ánh đèn vàng ấm từ xa trong rừng thông
      const winGlowMat = new THREE.MeshBasicMaterial({ color: "#ffbe5c" });
      [
        { x: -11, z: -13, rot: 0.5 },
        { x: 10.5, z: -12, rot: -0.6 },
        { x: 13.5, z: 6.5, rot: -1.9 }
      ].forEach((c) => {
        const h = new THREE.Group();
        h.position.set(c.x, -1.65, c.z);
        h.rotation.y = c.rot;
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 0.8, 0.95),
          new THREE.MeshStandardMaterial({ color: "#3d2018", roughness: 0.88 })
        );
        box.position.y = 0.4;
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.55, 4), bgFrostMat);
        roof.position.y = 1.05;
        roof.rotation.y = Math.PI / 4;
        const w = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.28), winGlowMat);
        w.position.set(0, 0.44, 0.48);
        h.add(box, roof, w);
        this.xmasBackdropGroup.add(h);
      });

      // Mặt trăng thật có bề mặt chi tiết (không chói trắng)
      const moonGroup = new THREE.Group();
      moonGroup.position.set(11.5, 11.2, -28);
      const moonTex = createMoonTexture("#dce7fa");
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(1.5, 32, 32),
        new THREE.MeshBasicMaterial({ map: moonTex, fog: false })
      );
      const moonHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowSprite,
          color: "#6b96d6",
          transparent: true,
          opacity: 0.28,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          fog: false
        })
      );
      moonHalo.scale.set(8.5, 8.5, 1);
      moonGroup.add(moon, moonHalo);
      this.xmasBackdropGroup.add(moonGroup);

      // Xe tuần lộc ánh vàng bay vòng cung trên bầu trời đêm Noel
      this.santaGroup = new THREE.Group();
      const sleigh = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.2, 0.3), this.matGoldSatin);
      this.santaGroup.add(sleigh);
      for (let r = 0; r < 3; r++) {
        const deer = new THREE.Mesh(
          new THREE.SphereGeometry(0.08, 8, 8),
          new THREE.MeshBasicMaterial({ color: r === 0 ? "#ff5c70" : "#f2cf7e", fog: false })
        );
        deer.position.set(0.55 + r * 0.38, 0.04 + (r % 2) * 0.05, 0);
        this.santaGroup.add(deer);
      }
      const sleighGlow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowSprite,
          color: "#f0c25e",
          transparent: true,
          opacity: 0.36,
          blending: THREE.AdditiveBlending,
          fog: false
        })
      );
      sleighGlow.scale.set(2.4, 1.2, 1);
      this.santaGroup.add(sleighGlow);
      this.xmasBackdropGroup.add(this.santaGroup);

      // Làn khói ấm bay lên từ ống khói nhà gỗ gần cây thông
      this.chimneySmoke = [];
      const smokeMat = new THREE.SpriteMaterial({
        map: this.glowSprite,
        color: "#c8d6eb",
        transparent: true,
        opacity: 0.28,
        depthWrite: false
      });
      for (let i = 0; i < 10; i++) {
        const sp = new THREE.Sprite(smokeMat.clone());
        sp.position.set(-1.55, -0.75 + i * 0.22, -0.75);
        sp.scale.setScalar(0.18 + i * 0.04);
        this.xmasBackdropGroup.add(sp);
        this.chimneySmoke.push({ sprite: sp, phase: i * 0.35 });
      }

      this.scene.add(this.xmasBackdropGroup);
    }

    buildTetBackdrop() {
      this.tetBackdropGroup = new THREE.Group();

      // Mặt hồ đêm tĩnh lặng phản chiếu lấp lánh như gương quanh sân lễ hội
      const lakeMirror = new THREE.Mesh(
        new THREE.RingGeometry(4.4, 45, 72),
        new THREE.MeshPhysicalMaterial({
          color: "#09030b",
          roughness: 0.08,
          metalness: 0.48,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06
        })
      );
      lakeMirror.rotation.x = -Math.PI / 2;
      lakeMirror.position.y = -1.68;
      lakeMirror.receiveShadow = true;
      this.tetBackdropGroup.add(lakeMirror);

      // Sân đá bát giác ở trung tâm kèm lan can đá trạm vàng
      const stoneIsland = new THREE.Mesh(
        new THREE.CylinderGeometry(4.45, 4.75, 0.22, 8),
        new THREE.MeshPhysicalMaterial({
          color: "#1b0811",
          roughness: 0.35,
          metalness: 0.2,
          clearcoat: 0.5
        })
      );
      stoneIsland.position.y = -1.72;
      stoneIsland.receiveShadow = true;
      this.tetBackdropGroup.add(stoneIsland);

      const courtRing = new THREE.Mesh(
        new THREE.RingGeometry(4.32, 4.46, 8),
        new THREE.MeshBasicMaterial({ color: "#d49a35", transparent: true, opacity: 0.55, side: THREE.DoubleSide })
      );
      courtRing.rotation.x = -Math.PI / 2;
      courtRing.position.y = -1.6;
      this.tetBackdropGroup.add(courtRing);

      // 8 Trụ đèn đá quanh bờ sân bát giác
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const r = 4.25;
        const px = Math.cos(ang) * r;
        const pz = Math.sin(ang) * r;
        const post = new THREE.Group();
        post.position.set(px, -1.6, pz);
        const col = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.11, 0.56, 8),
          new THREE.MeshStandardMaterial({ color: "#3b1721", roughness: 0.7 })
        );
        col.position.y = 0.28;
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.085, 12, 12),
          new THREE.MeshStandardMaterial({
            color: "#ffcf70",
            emissive: "#ff8533",
            emissiveIntensity: 1.6
          })
        );
        orb.position.y = 0.62;
        post.add(col, orb);
        this.tetBackdropGroup.add(post);
      }

      // Cầu Thê Húc đỏ son uốn cong bắc qua mặt hồ phía sau sân
      const bridgeGroup = new THREE.Group();
      bridgeGroup.position.set(0, -1.66, -7.8);
      const bridgeDeckCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-5.2, 0.05, 0),
        new THREE.Vector3(-2.6, 0.78, 0),
        new THREE.Vector3(0, 1.08, 0),
        new THREE.Vector3(2.6, 0.78, 0),
        new THREE.Vector3(5.2, 0.05, 0)
      ]);
      const redLacquerMat = new THREE.MeshPhysicalMaterial({
        color: "#8f1123",
        roughness: 0.35,
        clearcoat: 0.7
      });
      const deckMesh = new THREE.Mesh(
        new THREE.TubeGeometry(bridgeDeckCurve, 44, 0.42, 8, false),
        redLacquerMat
      );
      deckMesh.scale.set(1, 0.26, 2.2);
      bridgeGroup.add(deckMesh);

      [-0.78, 0.78].forEach((rz) => {
        const railCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-5.2, 0.52, rz),
          new THREE.Vector3(-2.6, 1.25, rz),
          new THREE.Vector3(0, 1.56, rz),
          new THREE.Vector3(2.6, 1.25, rz),
          new THREE.Vector3(5.2, 0.52, rz)
        ]);
        const rail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 44, 0.045, 8, false), this.matGoldSatin);
        bridgeGroup.add(rail);

        for (let k = 0; k <= 6; k++) {
          const pt = railCurve.getPoint(k / 6);
          const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.5, 8), redLacquerMat);
          pillar.position.set(pt.x, pt.y - 0.25, pt.z);
          bridgeGroup.add(pillar);

          if (k % 2 === 1) {
            const bLantern = new THREE.Mesh(
              new THREE.SphereGeometry(0.08, 10, 10),
              new THREE.MeshBasicMaterial({ color: "#ff9b42" })
            );
            bLantern.position.set(pt.x, pt.y + 0.08, pt.z);
            bridgeGroup.add(bLantern);
          }
        }
      });
      this.tetBackdropGroup.add(bridgeGroup);

      // Cổng Chào Xuân / Tam Quan đỏ vàng uy nghi trước lối lên cầu Thê Húc
      const gateGroup = new THREE.Group();
      gateGroup.position.set(0, -1.65, -4.65);
      const gatePostMat = new THREE.MeshPhysicalMaterial({ color: "#7d0e1f", roughness: 0.4, clearcoat: 0.6 });
      const gateRoofMat = new THREE.MeshStandardMaterial({ color: "#4a0a16", roughness: 0.65 });
      [-1.35, 1.35].forEach((gx) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.7, 14), gatePostMat);
        col.position.set(gx, 1.35, 0);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.24, 12), this.matGoldSatin);
        base.position.set(gx, 0.12, 0);
        const gl = new THREE.Mesh(
          new THREE.SphereGeometry(0.13, 12, 12),
          new THREE.MeshStandardMaterial({ color: "#ff4838", emissive: "#ff693c", emissiveIntensity: 1.5 })
        );
        gl.position.set(gx * 0.78, 2.15, 0.22);
        gateGroup.add(col, base, gl);
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.26, 0.22), gatePostMat);
      beam.position.y = 2.48;
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.34, 0.08), this.matGoldBright);
      plaque.position.set(0, 2.48, 0.12);
      const gateRoof1 = new THREE.Mesh(new THREE.ConeGeometry(2.35, 0.65, 4), gateRoofMat);
      gateRoof1.scale.set(1.25, 1, 0.55);
      gateRoof1.rotation.y = Math.PI / 4;
      gateRoof1.position.y = 2.86;
      const gateRoof2 = new THREE.Mesh(new THREE.ConeGeometry(1.45, 0.55, 4), gateRoofMat);
      gateRoof2.scale.set(1.25, 1, 0.55);
      gateRoof2.rotation.y = Math.PI / 4;
      gateRoof2.position.y = 3.25;
      gateGroup.add(beam, plaque, gateRoof1, gateRoof2);
      this.tetBackdropGroup.add(gateGroup);

      // 2 Cây Nêu Ngày Tết cao vút với dải phướn đỏ, vòng đồng xu vàng & đèn lồng rực rỡ
      [-4.6, 4.6].forEach((nx, nIdx) => {
        const neu = new THREE.Group();
        neu.position.set(nx, -1.65, -2.6);
        const pole = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.08, 6.2, 10),
          new THREE.MeshStandardMaterial({ color: "#5e4621", roughness: 0.75 })
        );
        pole.position.y = 3.1;
        neu.add(pole);

        const topCross = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.04), this.matGoldSatin);
        topCross.position.y = 5.9;
        const banner = new THREE.Mesh(
          new THREE.PlaneGeometry(0.32, 1.55),
          new THREE.MeshStandardMaterial({ color: "#b5152b", side: THREE.DoubleSide, roughness: 0.6 })
        );
        banner.position.set(nIdx === 0 ? 0.22 : -0.22, 5.05, 0);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.02, 8, 20), this.matGoldBright);
        ring.position.set(nIdx === 0 ? -0.35 : 0.35, 5.65, 0);
        const nLantern = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 12, 12),
          new THREE.MeshStandardMaterial({ color: "#e62436", emissive: "#ff5533", emissiveIntensity: 1.5 })
        );
        nLantern.position.set(nIdx === 0 ? -0.35 : 0.35, 5.25, 0);
        neu.add(topCross, banner, ring, nLantern);
        this.tetBackdropGroup.add(neu);
      });

      // 2 Cây đào & mai phụ đứng hai bên rìa hậu cảnh tạo chiều sâu vườn xuân
      [
        { x: -6.4, z: 1.4, col: "#ff9eba" },
        { x: 6.5, z: 1.2, col: "#ffd45c" }
      ].forEach((bt) => {
        const bgTree = new THREE.Group();
        bgTree.position.set(bt.x, -1.65, bt.z);
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.16, 2.4, 8),
          new THREE.MeshStandardMaterial({ color: "#3d1e18", roughness: 0.9 })
        );
        trunk.position.y = 1.2;
        bgTree.add(trunk);
        const blMat = new THREE.MeshStandardMaterial({
          color: bt.col,
          emissive: bt.col,
          emissiveIntensity: 0.25,
          roughness: 0.65
        });
        [
          [0, 2.6, 0, 0.72],
          [-0.6, 2.2, 0.3, 0.52],
          [0.55, 2.35, -0.25, 0.55],
          [-0.25, 3.05, -0.2, 0.45]
        ].forEach((cl) => {
          const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(cl[3], 1), blMat);
          puff.position.set(cl[0], cl[1], cl[2]);
          bgTree.add(puff);
        });
        this.tetBackdropGroup.add(bgTree);
      });

      // 20 Hoa Đăng thả trên mặt hồ tỏa ánh nến lung linh
      this.waterLotuses = [];
      const lotusPetalGeo = new THREE.ConeGeometry(0.11, 0.18, 5);
      const lotusPink = new THREE.MeshStandardMaterial({
        color: "#ff8fb1",
        emissive: "#61122a",
        emissiveIntensity: 0.5,
        roughness: 0.5
      });
      for (let i = 0; i < 20; i++) {
        const ang = (i / 20) * Math.PI * 2 + Math.random() * 0.25;
        const dist = 5.3 + (i % 4) * 1.45;
        const wl = new THREE.Group();
        wl.position.set(Math.cos(ang) * dist, -1.62, Math.sin(ang) * dist);
        for (let p = 0; p < 6; p++) {
          const pa = (p / 6) * Math.PI * 2;
          const pet = new THREE.Mesh(lotusPetalGeo, lotusPink);
          pet.position.set(Math.cos(pa) * 0.08, 0.04, Math.sin(pa) * 0.08);
          pet.rotation.z = Math.cos(pa) * 0.5;
          pet.rotation.x = -Math.sin(pa) * 0.5;
          wl.add(pet);
        }
        const candle = new THREE.Mesh(
          new THREE.SphereGeometry(0.045, 8, 8),
          new THREE.MeshBasicMaterial({ color: "#ffe184" })
        );
        candle.position.y = 0.07;
        const glow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.glowSprite,
            color: "#ffab4a",
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
          })
        );
        glow.scale.set(0.7, 0.7, 1);
        glow.position.y = 0.1;
        wl.add(candle, glow);
        this.tetBackdropGroup.add(wl);

        // Vòng gợn sóng lấp lánh quanh hoa đăng trên mặt hồ
        const ripple = new THREE.Mesh(
          new THREE.RingGeometry(0.22, 0.25, 24),
          new THREE.MeshBasicMaterial({
            color: "#ffbe6b",
            transparent: true,
            opacity: 0.35,
            side: THREE.DoubleSide
          })
        );
        ripple.rotation.x = -Math.PI / 2;
        ripple.position.set(wl.position.x, -1.66, wl.position.z);
        this.tetBackdropGroup.add(ripple);

        this.waterLotuses.push({ mesh: wl, ripple, baseY: -1.62, phase: i * 0.8 });
      }

      // Vòng chân trời 360° mái đình truyền thống & đèn lồng xa
      const tetHorizonTex = createHorizonPanoramaTexture("tet");
      const tetHorizon = new THREE.Mesh(
        new THREE.CylinderGeometry(40, 40, 12, 64, 1, true),
        new THREE.MeshBasicMaterial({
          map: tetHorizonTex,
          transparent: true,
          side: THREE.BackSide,
          depthWrite: false,
          fog: true
        })
      );
      tetHorizon.position.y = 2.1;
      this.tetBackdropGroup.add(tetHorizon);

      // 6 Cổng đình / lầu vọng nguyệt cổ truyền quanh hậu cảnh
      const roofMat = new THREE.MeshStandardMaterial({ color: "#3d0914", roughness: 0.72 });
      const pillarMat = new THREE.MeshStandardMaterial({ color: "#6e101f", roughness: 0.65 });
      const eaveTrim = new THREE.MeshStandardMaterial({
        color: "#d49a35",
        metalness: 0.7,
        roughness: 0.3
      });
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.35;
        const dist = 16.5;
        const pav = new THREE.Group();
        pav.position.set(Math.cos(ang) * dist, -1.65, Math.sin(ang) * dist);
        pav.lookAt(0, -1.65, 0);

        const base = new THREE.Mesh(
          new THREE.BoxGeometry(3.4, 0.28, 1.4),
          new THREE.MeshStandardMaterial({ color: "#2b161b", roughness: 0.85 })
        );
        base.position.y = 0.14;
        pav.add(base);

        [-1.15, 1.15].forEach((px) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 1.45, 10), pillarMat);
          col.position.set(px, 0.95, 0);
          pav.add(col);
        });

        const r1 = new THREE.Mesh(new THREE.ConeGeometry(2.6, 0.75, 4), roofMat);
        r1.position.y = 1.98;
        r1.rotation.y = Math.PI / 4;

        const r2 = new THREE.Mesh(new THREE.ConeGeometry(1.7, 0.65, 4), roofMat);
        r2.position.y = 2.55;
        r2.rotation.y = Math.PI / 4;

        const trim = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.08, 1.35), eaveTrim);
        trim.position.y = 1.62;

        [-1.25, 1.25].forEach((lx) => {
          const l = new THREE.Mesh(
            new THREE.SphereGeometry(0.15, 10, 10),
            new THREE.MeshBasicMaterial({ color: "#ff693c" })
          );
          l.position.set(lx, 1.38, 0.55);
          pav.add(l);
        });

        pav.add(r1, r2, trim);
        this.tetBackdropGroup.add(pav);
      }

      // Mặt trăng xuân vàng ấm có bề mặt thật
      const springMoon = new THREE.Group();
      springMoon.position.set(-10.5, 11.2, -28);
      const springMoonTex = createMoonTexture("#f6dba4");
      const mDisc = new THREE.Mesh(
        new THREE.SphereGeometry(1.6, 32, 32),
        new THREE.MeshBasicMaterial({ map: springMoonTex, fog: false })
      );
      const mHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowSprite,
          color: "#d47c2e",
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          fog: false
        })
      );
      mHalo.scale.set(9.5, 9.5, 1);
      springMoon.add(mDisc, mHalo);
      this.tetBackdropGroup.add(springMoon);

      // 48 Đèn trời (Hoa đăng) bay lơ lửng lên bầu trời đêm Giao Thừa
      this.skyLanterns = [];
      const lanternBodyGeo = new THREE.CylinderGeometry(0.14, 0.09, 0.28, 10);
      const lanternMat = new THREE.MeshBasicMaterial({ color: "#ff8c3a", fog: false });
      for (let i = 0; i < 48; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 7.2 + Math.random() * 17;
        const lg = new THREE.Group();
        lg.position.set(Math.cos(ang) * dist, Math.random() * 11 - 0.5, Math.sin(ang) * dist);
        const body = new THREE.Mesh(lanternBodyGeo, lanternMat);
        const halo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.glowSprite,
            color: "#ff9b42",
            transparent: true,
            opacity: 0.45,
            blending: THREE.AdditiveBlending,
            fog: false
          })
        );
        halo.scale.set(0.9, 0.9, 1);
        lg.add(body, halo);
        this.tetBackdropGroup.add(lg);
        this.skyLanterns.push({
          mesh: lg,
          speed: 0.008 + Math.random() * 0.012,
          phase: Math.random() * Math.PI * 2
        });
      }

      this.scene.add(this.tetBackdropGroup);
    }

    buildFloorAndStars() {
      // Mặt sàn đá đen phản chiếu ánh sáng & bóng đổ mềm
      const floorGeo = new THREE.CircleGeometry(18, 64);
      const floorMat = new THREE.MeshPhysicalMaterial({
        color: "#090812",
        roughness: 0.22,
        metalness: 0.35,
        clearcoat: 0.9,
        clearcoatRoughness: 0.18
      });
      this.floor = new THREE.Mesh(floorGeo, floorMat);
      this.floor.rotation.x = -Math.PI / 2;
      this.floor.position.y = -1.65;
      this.floor.receiveShadow = true;
      this.scene.add(this.floor);

      // Vòng tròn hào quang vàng tinh tế trên mặt sàn
      const ringGeo = new THREE.RingGeometry(2.35, 2.4, 96);
      const ringMat = new THREE.MeshBasicMaterial({
        color: "#f6d584",
        transparent: true,
        opacity: 0.32,
        side: THREE.DoubleSide
      });
      this.floorRing = new THREE.Mesh(ringGeo, ringMat);
      this.floorRing.rotation.x = -Math.PI / 2;
      this.floorRing.position.y = -1.63;
      this.scene.add(this.floorRing);

      // Bầu trời sao 3D đa tầng chiều sâu
      const starCount = 450;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        const r = 18 + Math.random() * 28;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.55;
        starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        starPos[i * 3 + 1] = Math.max(-1, r * Math.cos(phi) + 1);
        starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 6;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
      const starMat = new THREE.PointsMaterial({
        color: "#fff3cf",
        size: 0.18,
        map: this.glowSprite,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      this.starField = new THREE.Points(starGeo, starMat);
      this.scene.add(this.starField);
    }

    /* -------------------- 1. HỘP QUÀ NHUNG ĐỎ 3D -------------------- */
    buildIntroGiftBox() {
      this.giftGroup = new THREE.Group();
      this.giftGroup.position.set(0, -0.35, 0);

      // Đế nhung đen viền vàng đỡ hộp quà
      const pedGeo = new THREE.CylinderGeometry(1.95, 2.18, 0.24, 64);
      const pedMat = new THREE.MeshPhysicalMaterial({
        color: "#150a14",
        roughness: 0.25,
        metalness: 0.45,
        clearcoat: 0.85
      });
      const ped = new THREE.Mesh(pedGeo, pedMat);
      ped.position.y = -1.16;
      ped.receiveShadow = true;
      this.giftGroup.add(ped);

      const pedRim = new THREE.Mesh(new THREE.TorusGeometry(1.97, 0.025, 16, 96), this.matGoldBright);
      pedRim.rotation.x = Math.PI / 2;
      pedRim.position.y = -1.04;
      this.giftGroup.add(pedRim);

      // Hộp quà chính bo góc chân thực
      this.boxAssembly = new THREE.Group();
      this.giftGroup.add(this.boxAssembly);

      const bodyGeo = new RoundedBoxGeometry(2.05, 1.85, 2.05, 5, 0.1);
      const bodyMesh = new THREE.Mesh(bodyGeo, this.matVelvetRed);
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      this.boxAssembly.add(bodyMesh);

      // Viền vàng bên trong miệng hộp khi mở nắp
      const innerRim = new THREE.Mesh(
        new RoundedBoxGeometry(1.88, 0.14, 1.88, 3, 0.04),
        this.matGoldBright
      );
      innerRim.position.y = 0.9;
      this.boxAssembly.add(innerRim);

      // Ruy-băng vàng bọc thân hộp
      const ribBodyA = new THREE.Mesh(new RoundedBoxGeometry(2.09, 1.87, 0.34, 3, 0.03), this.matGoldSatin);
      const ribBodyB = new THREE.Mesh(new RoundedBoxGeometry(0.34, 1.87, 2.09, 3, 0.03), this.matGoldSatin);
      ribBodyA.castShadow = true;
      ribBodyB.castShadow = true;
      this.boxAssembly.add(ribBodyA, ribBodyB);

      // Thẻ tên giấy kem 3D gắn mặt trước
      this.tagTex = createGiftTagTexture("Em Yêu");
      const tagMat = new THREE.MeshPhysicalMaterial({
        map: this.tagTex,
        roughness: 0.45,
        metalness: 0.04
      });
      this.tagMesh = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.58, 0.03, 2, 0.01), tagMat);
      this.tagMesh.position.set(0.45, -0.32, 1.07);
      this.tagMesh.rotation.z = -0.11;
      this.tagMesh.rotation.y = 0.04;
      this.boxAssembly.add(this.tagMesh);

      // Nắp hộp riêng biệt (xoay quanh bản lề sau để mở thật)
      this.lidPivot = new THREE.Group();
      this.lidPivot.position.set(0, 0.94, -1.08);
      this.boxAssembly.add(this.lidPivot);

      this.lidGroup = new THREE.Group();
      this.lidGroup.position.set(0, 0, 1.08);
      this.lidPivot.add(this.lidGroup);

      const lidMesh = new THREE.Mesh(
        new RoundedBoxGeometry(2.22, 0.46, 2.22, 5, 0.09),
        this.matVelvetRed
      );
      lidMesh.position.y = 0.12;
      lidMesh.castShadow = true;
      this.lidGroup.add(lidMesh);

      const ribLidA = new THREE.Mesh(new RoundedBoxGeometry(2.26, 0.48, 0.36, 3, 0.03), this.matGoldSatin);
      const ribLidB = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.48, 2.26, 3, 0.03), this.matGoldSatin);
      ribLidA.position.y = 0.125;
      ribLidB.position.y = 0.125;
      this.lidGroup.add(ribLidA, ribLidB);

      // Nơ vàng điêu khắc 3D trên nắp hộp (4 cánh cong + nút thắt + 2 dải đuôi uốn lượn)
      const bowGroup = new THREE.Group();
      bowGroup.position.set(0, 0.38, 0);
      this.lidGroup.add(bowGroup);

      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 24), this.matGoldBright);
      knot.scale.set(1.1, 0.85, 1.1);
      bowGroup.add(knot);

      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 + Math.PI / 4;
        const loopCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(Math.cos(ang) * 0.34, 0.28, Math.sin(ang) * 0.34),
          new THREE.Vector3(Math.cos(ang) * 0.56, 0.18, Math.sin(ang) * 0.56),
          new THREE.Vector3(Math.cos(ang) * 0.42, 0.0, Math.sin(ang) * 0.42),
          new THREE.Vector3(0, 0, 0)
        ]);
        const loopGeo = new THREE.TubeGeometry(loopCurve, 28, 0.075, 12, true);
        const loopMesh = new THREE.Mesh(loopGeo, this.matGoldSatin);
        loopMesh.scale.y = 0.72;
        loopMesh.castShadow = true;
        bowGroup.add(loopMesh);
      }

      // Hai dải ruy-băng rủ xuống mặt nắp
      [-1, 1].forEach((dir) => {
        const tailCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.02, 0),
          new THREE.Vector3(dir * 0.38, 0.06, 0.42),
          new THREE.Vector3(dir * 0.65, -0.02, 0.86)
        ]);
        const tailGeo = new THREE.TubeGeometry(tailCurve, 20, 0.05, 10, false);
        const tailMesh = new THREE.Mesh(tailGeo, this.matGoldSatin);
        tailMesh.scale.y = 0.45;
        bowGroup.add(tailMesh);
      });

      // Ánh sáng phép màu bên trong hộp quà (bừng sáng khi mở)
      this.boxInnerLight = new THREE.PointLight("#ffe29a", 0, 12, 1.4);
      this.boxInnerLight.position.set(0, 0.85, 0);
      this.boxAssembly.add(this.boxInnerLight);

      // 2 hộp quà nhỏ trang trí bên cạnh hộp chính
      const miniSpecs = [
        { pos: [-1.45, -0.78, 0.55], size: [0.62, 0.56, 0.62], rot: 0.38, col: "#14593f" },
        { pos: [1.48, -0.82, -0.35], size: [0.54, 0.48, 0.54], rot: -0.45, col: "#a81d38" }
      ];
      miniSpecs.forEach((m) => {
        const mg = new THREE.Group();
        mg.position.set(...m.pos);
        mg.rotation.y = m.rot;
        const mMat = this.matVelvetRed.clone();
        mMat.color = new THREE.Color(m.col);
        const box = new THREE.Mesh(new RoundedBoxGeometry(m.size[0], m.size[1], m.size[2], 3, 0.05), mMat);
        box.castShadow = true;
        const r1 = new THREE.Mesh(
          new RoundedBoxGeometry(m.size[0] + 0.02, m.size[1] + 0.02, 0.1, 2, 0.02),
          this.matGoldSatin
        );
        const r2 = new THREE.Mesh(
          new RoundedBoxGeometry(0.1, m.size[1] + 0.02, m.size[2] + 0.02, 2, 0.02),
          this.matGoldSatin
        );
        mg.add(box, r1, r2);
        this.giftGroup.add(mg);
      });

      // Bông hồng nhung 3D + cuộn thư tình nhỏ đặt trang nhã bên cạnh hộp quà
      const roseGroup = new THREE.Group();
      roseGroup.position.set(1.08, -0.96, 1.05);
      roseGroup.rotation.set(0.3, -0.45, 0.2);
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.018, 0.65, 8),
        new THREE.MeshStandardMaterial({ color: "#195c34", roughness: 0.7 })
      );
      stem.rotation.z = Math.PI / 2;
      roseGroup.add(stem);
      const budGroup = new THREE.Group();
      budGroup.position.x = 0.34;
      for (let p = 0; p < 6; p++) {
        const ang = (p / 6) * Math.PI * 2;
        const pet = new THREE.Mesh(
          new THREE.SphereGeometry(0.075, 10, 10),
          this.matVelvetRed
        );
        pet.scale.set(0.85, 1.25, 0.45);
        pet.position.set(Math.cos(ang) * 0.045, 0.02, Math.sin(ang) * 0.045);
        pet.rotation.y = -ang;
        budGroup.add(pet);
      }
      const corePet = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), this.matVelvetRed);
      budGroup.add(corePet);
      roseGroup.add(budGroup);
      this.giftGroup.add(roseGroup);

      // Vòng sáng vàng kim quay nhẹ quanh bệ hộp quà
      this.introHaloRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.35, 0.015, 10, 80),
        this.matGoldBright
      );
      this.introHaloRing.rotation.x = Math.PI / 2 - 0.14;
      this.introHaloRing.position.y = -0.98;
      this.giftGroup.add(this.introHaloRing);

      this.scene.add(this.giftGroup);
    }

    setRecipientName(name) {
      if (!this.tagMesh) return;
      if (this.tagTex) this.tagTex.dispose();
      this.tagTex = createGiftTagTexture(name);
      this.tagMesh.material.map = this.tagTex;
      this.tagMesh.material.needsUpdate = true;
    }

    /* -------------------- 2. CÂY THÔNG GIÁNG SINH 3D LỘNG LẪY -------------------- */
    createMiniBow(mat) {
      const bow = new THREE.Group();
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), mat);
      bow.add(knot);
      [-1, 1].forEach((s) => {
        const wing = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.024, 8, 16), mat);
        wing.position.set(s * 0.08, 0.02, 0);
        wing.rotation.z = s * 0.35;
        wing.scale.set(1.2, 0.72, 0.7);
        bow.add(wing);

        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.14, 0.015), mat);
        tail.position.set(s * 0.05, -0.075, 0.01);
        tail.rotation.z = s * 0.35;
        bow.add(tail);
      });
      return bow;
    }

    buildSnowman() {
      const sm = new THREE.Group();
      const snowMat = new THREE.MeshPhysicalMaterial({
        color: "#f9fbff",
        roughness: 0.65,
        sheen: 0.6,
        sheenColor: new THREE.Color("#ffffff")
      });
      const coalMat = new THREE.MeshStandardMaterial({ color: "#191922", roughness: 0.5 });

      const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 20), snowMat);
      b1.position.y = 0.28;
      b1.castShadow = true;
      const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 22, 18), snowMat);
      b2.position.y = 0.7;
      b2.castShadow = true;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 22, 18), snowMat);
      head.position.y = 1.03;
      head.castShadow = true;
      sm.add(b1, b2, head);

      // Mắt than & cúc áo
      [-0.06, 0.06].forEach((ex) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), coalMat);
        eye.position.set(ex, 1.07, 0.16);
        sm.add(eye);
      });
      [0.62, 0.74, 0.84].forEach((by) => {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), coalMat);
        btn.position.set(0, by, 0.23);
        sm.add(btn);
      });

      // Mũi cà rốt
      const nose = new THREE.Mesh(
        new THREE.ConeGeometry(0.032, 0.14, 12),
        new THREE.MeshStandardMaterial({ color: "#f26b1d", roughness: 0.45 })
      );
      nose.rotation.x = Math.PI / 2;
      nose.position.set(0, 1.02, 0.22);
      sm.add(nose);

      // Khăn quàng đỏ & mũ len Noel
      const scarf = new THREE.Mesh(
        new THREE.TorusGeometry(0.17, 0.042, 10, 24),
        this.matVelvetRed
      );
      scarf.rotation.x = Math.PI / 2;
      scarf.position.y = 0.89;
      const scarfTail = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.22, 0.03),
        this.matVelvetRed
      );
      scarfTail.position.set(0.1, 0.78, 0.15);
      scarfTail.rotation.z = -0.25;
      sm.add(scarf, scarfTail);

      const hatBrim = new THREE.Mesh(
        new THREE.TorusGeometry(0.16, 0.038, 10, 24),
        new THREE.MeshStandardMaterial({ color: "#f7f3eb", roughness: 0.85 })
      );
      hatBrim.rotation.x = Math.PI / 2;
      hatBrim.position.y = 1.15;
      const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.28, 20), this.matVelvetRed);
      hatCone.position.set(-0.02, 1.29, -0.01);
      hatCone.rotation.z = 0.18;
      const pom = new THREE.Mesh(
        new THREE.SphereGeometry(0.048, 12, 12),
        new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9 })
      );
      pom.position.set(-0.06, 1.43, -0.01);
      sm.add(hatBrim, hatCone, pom);

      // Hai tay cành gỗ
      [-1, 1].forEach((dir) => {
        const arm = new THREE.Mesh(
          new THREE.CylinderGeometry(0.014, 0.02, 0.34, 8),
          new THREE.MeshStandardMaterial({ color: "#4e2a1d", roughness: 0.9 })
        );
        arm.position.set(dir * 0.28, 0.75, 0.05);
        arm.rotation.z = dir * -0.95;
        sm.add(arm);
      });

      return sm;
    }

    buildCozyCabin() {
      const cabin = new THREE.Group();
      const wallMat = new THREE.MeshStandardMaterial({ color: "#693524", roughness: 0.82 });
      const snowMat = new THREE.MeshStandardMaterial({ color: "#f7f5f0", roughness: 0.72 });
      const winMat = new THREE.MeshStandardMaterial({
        color: "#ffe8a3",
        emissive: "#ffb347",
        emissiveIntensity: 2.2
      });

      const body = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.48, 0.56, 2, 0.03), wallMat);
      body.position.y = 0.24;
      body.castShadow = true;
      cabin.add(body);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.38, 4), this.matVelvetRed);
      roof.position.y = 0.64;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      cabin.add(roof);

      const snowRoof = new THREE.Mesh(new THREE.ConeGeometry(0.575, 0.18, 4), snowMat);
      snowRoof.position.y = 0.75;
      snowRoof.rotation.y = Math.PI / 4;
      cabin.add(snowRoof);

      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.24, 0.11), wallMat);
      chimney.position.set(0.18, 0.68, -0.08);
      cabin.add(chimney);

      // Cửa sổ & cửa chính phát sáng ấm áp
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.02), winMat);
      door.position.set(0, 0.14, 0.285);
      const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.02), winMat);
      w1.position.set(-0.18, 0.26, 0.285);
      const w2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.02), winMat);
      w2.position.set(0.18, 0.26, 0.285);
      cabin.add(door, w1, w2);

      const cabinLight = new THREE.PointLight("#ffaa44", 3.5, 4.5, 1.8);
      cabinLight.position.set(0, 0.28, 0.45);
      cabin.add(cabinLight);

      return cabin;
    }

    buildChristmasLanternPost() {
      const post = new THREE.Group();
      const ironMat = new THREE.MeshPhysicalMaterial({
        color: "#2a201b",
        metalness: 0.75,
        roughness: 0.35
      });
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, 1.45, 12), ironMat);
      pole.position.y = 0.72;
      pole.castShadow = true;
      post.add(pole);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.1, 16), this.matGoldSatin);
      base.position.y = 0.05;
      post.add(base);

      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.08, 0.24, 6),
        new THREE.MeshStandardMaterial({
          color: "#fff0ba",
          emissive: "#ffbe4d",
          emissiveIntensity: 2.3
        })
      );
      glass.position.y = 1.54;
      post.add(glass);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.12, 6), this.matGoldBright);
      cap.position.y = 1.71;
      post.add(cap);

      const glow = new THREE.PointLight("#ffbc54", 2.1, 5.2, 1.8);
      glow.position.y = 1.55;
      post.add(glow);

      return post;
    }

    buildChristmasTree() {
      this.xmasGroup = new THREE.Group();
      this.xmasGroup.position.set(0, -1.65, 0);

      // Đồi tuyết xanh ánh trăng dịu mắt (không chói trắng) + thảm nhung đỏ viền vàng
      const snowBase = new THREE.Mesh(
        new THREE.CylinderGeometry(2.35, 2.8, 0.18, 64),
        new THREE.MeshStandardMaterial({
          color: "#223352",
          roughness: 0.88,
          metalness: 0.05
        })
      );
      snowBase.position.y = 0.07;
      snowBase.receiveShadow = true;
      this.xmasGroup.add(snowBase);

      const treeSkirt = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 1.38, 0.06, 48),
        this.matVelvetRed
      );
      treeSkirt.position.y = 0.17;
      treeSkirt.receiveShadow = true;
      this.xmasGroup.add(treeSkirt);

      const skirtRim = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.028, 12, 64), this.matGoldBright);
      skirtRim.rotation.x = Math.PI / 2;
      skirtRim.position.y = 0.16;
      this.xmasGroup.add(skirtRim);

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.34, 0.9, 20),
        new THREE.MeshStandardMaterial({ color: "#442218", roughness: 0.9 })
      );
      trunk.position.y = 0.5;
      trunk.castShadow = true;
      this.xmasGroup.add(trunk);

      // 6 tầng tán thông 3D xếp lớp kèm viền tuyết phủ mịn trên đầu nhánh
      const pineMat = new THREE.MeshPhysicalMaterial({
        map: this.pineTex,
        color: "#1a6e49",
        roughness: 0.72,
        metalness: 0.05,
        sheen: 0.45,
        sheenColor: new THREE.Color("#a8ebd0")
      });
      const snowTipMat = new THREE.MeshStandardMaterial({
        color: "#f2f5fa",
        roughness: 0.8,
        transparent: true,
        opacity: 0.55
      });

      const tiers = [
        { r: 1.92, h: 1.5, y: 1.38 },
        { r: 1.62, h: 1.38, y: 2.0 },
        { r: 1.34, h: 1.28, y: 2.6 },
        { r: 1.04, h: 1.18, y: 3.18 },
        { r: 0.75, h: 1.02, y: 3.72 },
        { r: 0.46, h: 0.88, y: 4.22 }
      ];

      tiers.forEach((t, idx) => {
        const coneGeo = new THREE.ConeGeometry(t.r, t.h, 28, 4, false);
        const pos = coneGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const vx = pos.getX(i);
          const vy = pos.getY(i);
          const vz = pos.getZ(i);
          const rad = Math.hypot(vx, vz);
          if (rad > 0.05) {
            const ang = Math.atan2(vz, vx);
            const ripple = 1 + 0.11 * Math.sin(ang * (8 + idx));
            pos.setX(i, vx * ripple);
            pos.setZ(i, vz * ripple);
            pos.setY(i, vy - 0.065 * Math.abs(Math.sin(ang * 7)));
          }
        }
        coneGeo.computeVertexNormals();
        const cone = new THREE.Mesh(coneGeo, pineMat);
        cone.position.y = t.y;
        cone.rotation.y = idx * 0.45;
        cone.castShadow = true;
        cone.receiveShadow = true;
        this.xmasGroup.add(cone);

        // Lớp tuyết nhẹ phủ viền ngọn tán
        const frost = new THREE.Mesh(new THREE.ConeGeometry(t.r * 0.56, t.h * 0.42, 16), snowTipMat);
        frost.position.y = t.y + t.h * 0.28;
        frost.rotation.y = idx * 0.45;
        this.xmasGroup.add(frost);
      });

      // Dây ruy-băng vàng kim 3D xoắn quanh cây thông
      const garlandPoints = [];
      for (let i = 0; i <= 100; i++) {
        const u = i / 100;
        const y = 0.92 + u * 3.55;
        const r = (1 - u * 0.84) * 1.9;
        const a = u * Math.PI * 8.5;
        garlandPoints.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
      }
      const garlandCurve = new THREE.CatmullRomCurve3(garlandPoints);
      const garlandMesh = new THREE.Mesh(
        new THREE.TubeGeometry(garlandCurve, 150, 0.036, 8, false),
        this.matGoldBright
      );
      this.xmasGroup.add(garlandMesh);

      // Chuỗi hạt ngọc trai lấp lánh xoắn lệch pha
      const pearlGeo = new THREE.SphereGeometry(0.036, 10, 10);
      const pearlMat = new THREE.MeshPhysicalMaterial({
        color: "#fff8ec",
        metalness: 0.25,
        roughness: 0.15,
        clearcoat: 1.0
      });
      for (let i = 0; i < 84; i++) {
        const u = i / 84;
        const y = 0.98 + u * 3.4;
        const r = (1 - u * 0.84) * 1.88;
        const a = u * Math.PI * 8.5 + Math.PI * 0.65;
        const pearl = new THREE.Mesh(pearlGeo, pearlMat);
        pearl.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        this.xmasGroup.add(pearl);
      }

      // 60 Đèn đom đóm 3D phát sáng dọc theo tán thông
      this.xmasBulbs = [];
      const bulbColors = ["#ffe594", "#ff6680", "#fff5db", "#ffd059"];
      const bulbGeo = new THREE.SphereGeometry(0.056, 12, 12);
      for (let i = 0; i < 60; i++) {
        const u = (i + 0.5) / 60;
        const y = 0.92 + u * 3.52;
        const r = (1 - u * 0.83) * 1.89;
        const a = u * Math.PI * 9.2 + 0.4;
        const col = bulbColors[i % bulbColors.length];
        const mat = new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 1.9,
          roughness: 0.2
        });
        const bulb = new THREE.Mesh(bulbGeo, mat);
        bulb.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        this.xmasGroup.add(bulb);
        this.xmasBulbs.push({ mesh: bulb, phase: i * 0.65 });
      }

      // 22 Quả châu thủy tinh có mũ vàng treo trên cây thông
      const decoSphere = new THREE.SphereGeometry(0.115, 20, 20);
      const capGeo = new THREE.CylinderGeometry(0.032, 0.036, 0.045, 10);
      const decoColors = ["#c81e3a", "#f2c66d", "#e8eef2", "#1e7a56"];
      for (let i = 0; i < 22; i++) {
        const u = 0.08 + (i / 22) * 0.78;
        const y = 0.92 + u * 3.45;
        const r = (1 - u * 0.82) * 1.82;
        const a = i * 2.05;
        const bg = new THREE.Group();
        bg.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        const mat = new THREE.MeshPhysicalMaterial({
          color: decoColors[i % decoColors.length],
          metalness: 0.82,
          roughness: 0.1,
          clearcoat: 1.0
        });
        const bauble = new THREE.Mesh(decoSphere, mat);
        bauble.castShadow = true;
        const cap = new THREE.Mesh(capGeo, this.matGoldBright);
        cap.position.y = 0.115;
        bg.add(bauble, cap);
        this.xmasGroup.add(bg);
      }

      // 6 Nơ nhung đỏ thắt trên cành thông
      for (let i = 0; i < 6; i++) {
        const u = 0.18 + (i / 6) * 0.56;
        const y = 0.95 + u * 3.35;
        const r = (1 - u * 0.82) * 1.86;
        const a = i * 1.9 + 0.9;
        const bow = this.createMiniBow(this.matVelvetRed);
        bow.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        bow.lookAt(Math.cos(a) * r * 2, y, Math.sin(a) * r * 2);
        bow.scale.setScalar(1.15);
        this.xmasGroup.add(bow);
      }

      // 10 Ngọn nến Giáng Sinh phát sáng ấm áp trên đầu nhánh
      this.xmasFlames = [];
      for (let i = 0; i < 10; i++) {
        const u = 0.14 + (i / 10) * 0.68;
        const y = 0.92 + u * 3.4;
        const r = (1 - u * 0.82) * 1.88;
        const a = i * 2.4 + 0.3;
        const candle = new THREE.Group();
        candle.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        const wax = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.028, 0.16, 10),
          new THREE.MeshStandardMaterial({ color: "#fff8eb", roughness: 0.5 })
        );
        wax.position.y = 0.08;
        const flame = new THREE.Mesh(
          new THREE.ConeGeometry(0.022, 0.07, 8),
          new THREE.MeshStandardMaterial({
            color: "#fff3b0",
            emissive: "#ffaa2b",
            emissiveIntensity: 2.6
          })
        );
        flame.position.y = 0.19;
        candle.add(wax, flame);
        this.xmasGroup.add(candle);
        this.xmasFlames.push({ mesh: flame, phase: i * 1.1 });
      }

      // Ngôi sao 3D vàng rực rỡ kèm vòng hào quang sao trên đỉnh cây thông
      const starShape = new THREE.Shape();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? 0.38 : 0.16;
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) starShape.moveTo(px, py);
        else starShape.lineTo(px, py);
      }
      starShape.closePath();
      const starGeo = new THREE.ExtrudeGeometry(starShape, {
        depth: 0.09,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.02,
        bevelSegments: 3
      });
      starGeo.center();
      this.xmasStar = new THREE.Mesh(
        starGeo,
        new THREE.MeshStandardMaterial({
          color: "#fff2bd",
          emissive: "#ffd25a",
          emissiveIntensity: 2.2,
          metalness: 0.85,
          roughness: 0.15
        })
      );
      this.xmasStar.position.y = 4.86;
      this.xmasGroup.add(this.xmasStar);

      this.xmasStarHalo = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.014, 10, 48),
        this.matGoldBright
      );
      this.xmasStarHalo.position.y = 4.86;
      this.xmasGroup.add(this.xmasStarHalo);

      const starLight = new THREE.PointLight("#ffd670", 3.4, 8, 1.6);
      starLight.position.y = 4.84;
      this.xmasGroup.add(starLight);

      // Người tuyết, Ngôi nhà ấm áp & 2 Đèn lồng Noel xung quanh gốc cây
      const snowman = this.buildSnowman();
      snowman.position.set(1.75, 0.08, 0.72);
      snowman.rotation.y = -0.55;
      this.xmasGroup.add(snowman);

      const cabin = this.buildCozyCabin();
      cabin.position.set(-1.62, 0.12, -0.78);
      cabin.rotation.y = 0.65;
      this.xmasGroup.add(cabin);

      const lampLeft = this.buildChristmasLanternPost();
      lampLeft.position.set(-1.95, 0.1, 0.85);
      const lampRight = this.buildChristmasLanternPost();
      lampRight.position.set(1.75, 0.1, -1.12);
      this.xmasGroup.add(lampLeft, lampRight);

      // 8 Hộp quà gói ruy-băng + nơ đặt quanh gốc cây thông
      const treePresents = [
        { pos: [-1.15, 0.34, 1.05], s: [0.56, 0.45, 0.56], rot: 0.4, col: "#9e142c" },
        { pos: [1.05, 0.31, 0.96], s: [0.48, 0.4, 0.48], rot: -0.35, col: "#d99d36" },
        { pos: [-0.42, 0.29, 1.48], s: [0.44, 0.36, 0.44], rot: 0.18, col: "#1b6b4c" },
        { pos: [0.48, 0.32, 1.32], s: [0.4, 0.34, 0.4], rot: -0.5, col: "#b8233f" },
        { pos: [-0.88, 0.28, -1.18], s: [0.46, 0.38, 0.46], rot: 0.6, col: "#1b6b4c" },
        { pos: [0.62, 0.32, -1.15], s: [0.52, 0.42, 0.52], rot: 0.7, col: "#8d142a" },
        { pos: [-1.52, 0.26, 0.28], s: [0.42, 0.34, 0.42], rot: -0.22, col: "#d99d36" },
        { pos: [1.45, 0.26, -0.24], s: [0.42, 0.34, 0.42], rot: 0.32, col: "#9e142c" }
      ];
      treePresents.forEach((p) => {
        const g = new THREE.Group();
        g.position.set(...p.pos);
        g.rotation.y = p.rot;
        const m = this.matVelvetRed.clone();
        m.color = new THREE.Color(p.col);
        const b = new THREE.Mesh(new RoundedBoxGeometry(p.s[0], p.s[1], p.s[2], 3, 0.04), m);
        b.castShadow = true;
        const rb1 = new THREE.Mesh(
          new RoundedBoxGeometry(p.s[0] + 0.02, p.s[1] + 0.02, 0.08, 2, 0.01),
          this.matGoldSatin
        );
        const rb2 = new THREE.Mesh(
          new RoundedBoxGeometry(0.08, p.s[1] + 0.02, p.s[2] + 0.02, 2, 0.01),
          this.matGoldSatin
        );
        const miniBow = this.createMiniBow(this.matGoldBright);
        miniBow.position.y = p.s[1] / 2 + 0.03;
        g.add(b, rb1, rb2, miniBow);
        this.xmasGroup.add(g);
      });

      // Chú tuần lộc vàng kim sang trọng đứng bên người tuyết
      const reindeer = new THREE.Group();
      reindeer.position.set(1.18, 0.1, -0.58);
      reindeer.rotation.y = -0.75;
      const rBody = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.22, 0.18, 3, 0.06), this.matGoldSatin);
      rBody.position.y = 0.36;
      rBody.castShadow = true;
      const rNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 0.26, 10), this.matGoldSatin);
      rNeck.position.set(0.16, 0.52, 0);
      rNeck.rotation.z = -0.35;
      const rHead = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.12, 0.12, 2, 0.04), this.matGoldSatin);
      rHead.position.set(0.24, 0.65, 0);
      const rNose = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 8, 8),
        new THREE.MeshStandardMaterial({ color: "#ff3352", emissive: "#ff2a48", emissiveIntensity: 1.5 })
      );
      rNose.position.set(0.34, 0.64, 0);
      reindeer.add(rBody, rNeck, rHead, rNose);
      [
        [-0.14, 0.16, 0.06],
        [-0.14, 0.16, -0.06],
        [0.14, 0.16, 0.06],
        [0.14, 0.16, -0.06]
      ].forEach((lp) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), this.matGoldSatin);
        leg.position.set(...lp);
        reindeer.add(leg);
      });
      [-1, 1].forEach((side) => {
        const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.015, 0.22, 6), this.matGoldBright);
        antler.position.set(0.2, 0.78, side * 0.05);
        antler.rotation.x = side * 0.32;
        antler.rotation.z = 0.2;
        reindeer.add(antler);
      });
      this.xmasGroup.add(reindeer);

      // 3 Kẹo gậy Noel sọc đỏ trắng trang trí quanh các hộp quà
      [
        { pos: [-0.82, 0.14, 1.38], rot: [0.2, 0.4, -0.3] },
        { pos: [0.78, 0.14, 1.28], rot: [-0.15, -0.5, 0.25] }
      ].forEach((cc) => {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0, 0.32, 0),
          new THREE.Vector3(0.06, 0.42, 0),
          new THREE.Vector3(0.14, 0.36, 0)
        ]);
        const cane = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 20, 0.03, 8, false),
          new THREE.MeshPhysicalMaterial({ color: "#f5f5f8", roughness: 0.25, clearcoat: 0.8 })
        );
        const stripe = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 20, 0.0315, 8, false),
          new THREE.MeshStandardMaterial({ color: "#c91c34", wireframe: true })
        );
        const cg = new THREE.Group();
        cg.add(cane, stripe);
        cg.position.set(...cc.pos);
        cg.rotation.set(...cc.rot);
        this.xmasGroup.add(cg);
      });

      // 4 Điểm neo 3D thật cho 4 món quà Giáng Sinh tương tác
      this.xmasAnchors = [
        new THREE.Vector3(0, 4.32, 0.35),      // Ngôi Sao Bắc Đẩu (dưới đỉnh một chút để không đè chữ)
        new THREE.Vector3(-1.1, 2.58, 0.9),    // Quả Châu Nhung Đỏ
        new THREE.Vector3(1.16, 2.15, 0.8),    // Chuông Vàng Đêm Thánh
        new THREE.Vector3(-1.2, 0.65, 1.2)     // Hộp Quà Dưới Gốc Thông
      ];

      this.scene.add(this.xmasGroup);
    }

    /* -------------------- 3. CÀNH ĐÀO & MAI VÀNG TẾT 3D THẬT -------------------- */
    buildTetBlossomTree() {
      this.tetGroup = new THREE.Group();
      this.tetGroup.position.set(0, -1.65, 0);

      // Thảm gấm đỏ viền vàng đặt chậu đào + vật phẩm Tết truyền thống
      const silkMat = new THREE.MeshPhysicalMaterial({
        color: "#5c0a1a",
        roughness: 0.72,
        sheen: 0.85,
        sheenColor: new THREE.Color("#d94862")
      });
      const tetRug = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.5, 0.08, 64), silkMat);
      tetRug.position.y = 0.04;
      tetRug.receiveShadow = true;
      this.tetGroup.add(tetRug);

      const rugRim = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.03, 12, 64), this.matGoldBright);
      rugRim.rotation.x = Math.PI / 2;
      rugRim.position.y = 0.07;
      this.tetGroup.add(rugRim);

      // Cặp bánh chưng xanh buộc lạt vàng trên khay gỗ
      const tray = new THREE.Mesh(
        new RoundedBoxGeometry(0.95, 0.07, 0.62, 2, 0.02),
        new THREE.MeshStandardMaterial({ color: "#572617", roughness: 0.65 })
      );
      tray.position.set(-1.35, 0.11, 0.92);
      tray.rotation.y = 0.42;
      this.tetGroup.add(tray);

      const leafMat = new THREE.MeshStandardMaterial({ color: "#1c5e31", roughness: 0.75 });
      const latMat = new THREE.MeshStandardMaterial({ color: "#ecd391", roughness: 0.5 });
      [-0.22, 0.22].forEach((bx) => {
        const bc = new THREE.Group();
        bc.position.set(bx, 0.12, 0);
        const cake = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.15, 0.36, 2, 0.02), leafMat);
        cake.castShadow = true;
        const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.16, 0.028), latMat);
        const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.16, 0.37), latMat);
        bc.add(cake, l1, l2);
        tray.add(bc);
      });

      // Mâm Ngũ Quả (dưa hấu, bưởi vàng, quýt) đặt bên phải gốc đào
      const fruitPedestal = new THREE.Group();
      fruitPedestal.position.set(1.28, 0.08, 0.88);
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.22, 0.16, 28), this.matGoldSatin);
      plate.position.y = 0.08;
      const melon = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 16, 16),
        new THREE.MeshPhysicalMaterial({ color: "#145229", roughness: 0.3, clearcoat: 0.6 })
      );
      melon.scale.set(1, 1.2, 1);
      melon.position.set(-0.1, 0.28, -0.06);
      const pomelo = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 14, 14),
        new THREE.MeshStandardMaterial({ color: "#d6ba3a", roughness: 0.55 })
      );
      pomelo.position.set(0.15, 0.24, 0.04);
      const tangerine1 = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 12, 12),
        new THREE.MeshStandardMaterial({ color: "#e86a17", roughness: 0.45 })
      );
      tangerine1.position.set(0.02, 0.21, 0.16);
      const tangerine2 = tangerine1.clone();
      tangerine2.position.set(-0.18, 0.21, 0.13);
      fruitPedestal.add(plate, melon, pomelo, tangerine1, tangerine2);
      this.tetGroup.add(fruitPedestal);

      // Xấp bao lì xì đỏ & cặp thỏi vàng Kim Nguyên Bảo đặt phía trước chậu
      for (let i = 0; i < 3; i++) {
        const env = new THREE.Mesh(
          new RoundedBoxGeometry(0.28, 0.025, 0.42, 2, 0.008),
          this.matVelvetRed
        );
        env.position.set(0.32 + i * 0.08, 0.1 + i * 0.025, 1.32 - i * 0.06);
        env.rotation.y = -0.3 + i * 0.25;
        this.tetGroup.add(env);
      }

      // Thỏi vàng Kim Nguyên Bảo lấp lánh
      [-0.36, -0.12].forEach((ix, idx) => {
        const ingot = new THREE.Group();
        ingot.position.set(ix, 0.12, 1.38 + idx * 0.06);
        ingot.rotation.y = idx === 0 ? 0.3 : -0.2;
        const base = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.07, 0.09, 12),
          this.matGoldBright
        );
        base.scale.set(1.4, 1, 0.75);
        const top = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), this.matGoldBright);
        top.position.y = 0.04;
        ingot.add(base, top);
        this.tetGroup.add(ingot);
      });

      // 4 Khánh treo Tết đỏ tua rua vàng đung đưa trên cành đào
      this.tetCharms = [];
      [
        [-1.95, 3.05, 0.18],
        [1.82, 3.45, -0.05],
        [-0.95, 4.02, -0.35],
        [0.98, 4.18, -0.32]
      ].forEach((cp) => {
        const charm = new THREE.Group();
        charm.position.set(...cp);
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.18, 6), this.matGoldBright);
        wire.position.y = -0.09;
        const diamond = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 0.16, 0.03),
          this.matVelvetRed
        );
        diamond.rotation.z = Math.PI / 4;
        diamond.position.y = -0.26;
        const border = new THREE.Mesh(
          new THREE.BoxGeometry(0.175, 0.175, 0.02),
          this.matGoldBright
        );
        border.rotation.z = Math.PI / 4;
        border.position.y = -0.26;
        const tassel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.01, 0.03, 0.22, 8),
          this.matVelvetRed
        );
        tassel.position.y = -0.46;
        charm.add(wire, diamond, border, tassel);
        this.tetGroup.add(charm);
        this.tetCharms.push(charm);
      });

      // 2 Trụ đèn lồng gỗ Tết hai bên gốc cây
      [-2.0, 1.95].forEach((lx, idx) => {
        const stand = new THREE.Group();
        stand.position.set(lx, 0.08, idx === 0 ? 0.45 : -0.55);
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.035, 0.05, 2.2, 10),
          new THREE.MeshStandardMaterial({ color: "#4d1a16", roughness: 0.7 })
        );
        post.position.y = 1.1;
        const arm = new THREE.Mesh(
          new THREE.BoxGeometry(0.36, 0.04, 0.04),
          new THREE.MeshStandardMaterial({ color: "#4d1a16", roughness: 0.7 })
        );
        arm.position.set(idx === 0 ? 0.16 : -0.16, 2.15, 0);
        const lantern = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 16, 14),
          new THREE.MeshStandardMaterial({
            color: "#d6182c",
            emissive: "#ff4136",
            emissiveIntensity: 1.4,
            roughness: 0.3
          })
        );
        lantern.scale.set(1, 1.2, 1);
        lantern.position.set(idx === 0 ? 0.3 : -0.3, 1.9, 0);
        const lGlow = new THREE.PointLight("#ff7043", 2.2, 5, 1.7);
        lGlow.position.copy(lantern.position);
        stand.add(post, arm, lantern, lGlow);
        this.tetGroup.add(stand);
      });

      // Chậu gốm sứ đỏ viền vàng trang trọng
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.54, 0.78, 36),
        new THREE.MeshPhysicalMaterial({
          color: "#7a0e20",
          roughness: 0.22,
          metalness: 0.15,
          clearcoat: 0.9
        })
      );
      pot.position.y = 0.4;
      pot.castShadow = true;
      pot.receiveShadow = true;
      this.tetGroup.add(pot);

      const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.045, 16, 48), this.matGoldBright);
      potRim.rotation.x = Math.PI / 2;
      potRim.position.y = 0.78;
      this.tetGroup.add(potRim);

      const barkMat = new THREE.MeshStandardMaterial({
        color: "#43221c",
        roughness: 0.88,
        bumpMap: this.velvetBump,
        bumpScale: 0.03
      });

      const branchDefs = [
        {
          pts: [[0, 0.7, 0], [-0.25, 1.6, 0.1], [-0.15, 2.55, -0.15], [0.22, 3.65, 0.05], [0.08, 4.45, -0.1]],
          r: 0.13
        },
        {
          pts: [[-0.2, 1.75, 0.05], [-0.95, 2.35, 0.45], [-1.7, 2.85, 0.35], [-2.15, 3.25, 0.15]],
          r: 0.08
        },
        {
          pts: [[-0.08, 2.45, -0.1], [0.75, 2.95, 0.45], [1.55, 3.35, 0.25], [2.05, 3.65, -0.1]],
          r: 0.075
        },
        {
          pts: [[0.1, 3.1, 0], [-0.75, 3.75, -0.45], [-1.35, 4.25, -0.3]],
          r: 0.055
        },
        {
          pts: [[0.15, 3.4, 0.05], [0.88, 3.95, -0.45], [1.38, 4.42, -0.25]],
          r: 0.05
        },
        {
          pts: [[-0.65, 2.15, 0.3], [-1.15, 1.95, -0.55], [-1.55, 2.25, -0.8]],
          r: 0.048
        },
        {
          pts: [[0.48, 2.65, 0.25], [0.95, 2.25, 0.85], [1.38, 2.55, 1.1]],
          r: 0.044
        },
        {
          pts: [[-0.45, 3.35, 0.2], [-0.92, 3.65, 0.82], [-1.25, 4.02, 0.95]],
          r: 0.04
        },
        {
          pts: [[0.18, 3.85, -0.1], [0.45, 4.35, 0.52], [0.68, 4.68, 0.65]],
          r: 0.036
        },
        {
          pts: [[-0.12, 2.0, -0.12], [0.35, 1.95, -0.85], [0.75, 2.35, -1.15]],
          r: 0.042
        }
      ];

      const flowerAnchorPts = [];
      branchDefs.forEach((b) => {
        const curve = new THREE.CatmullRomCurve3(b.pts.map((p) => new THREE.Vector3(...p)));
        const geo = new THREE.TubeGeometry(curve, 32, b.r, 10, false);
        const mesh = new THREE.Mesh(geo, barkMat);
        mesh.castShadow = true;
        this.tetGroup.add(mesh);

        // Lấy nhiều điểm rải hoa đào & hoa mai dọc theo từng nhánh cho tán hoa rực rỡ
        for (let k = 0.2; k <= 1.0; k += 0.042) {
          flowerAnchorPts.push(curve.getPoint(k));
        }
      });

      // Tạo hình bông hoa 5 cánh 3D chân thực
      const pinkMat = new THREE.MeshPhysicalMaterial({
        color: "#ffa8c2",
        emissive: "#521426",
        emissiveIntensity: 0.35,
        roughness: 0.45,
        sheen: 0.8,
        sheenColor: new THREE.Color("#ffdce8")
      });
      const maiMat = new THREE.MeshPhysicalMaterial({
        color: "#ffd966",
        emissive: "#6b4708",
        emissiveIntensity: 0.4,
        roughness: 0.35
      });
      const centerMat = new THREE.MeshBasicMaterial({ color: "#fff1a8" });

      const petalGeo = new THREE.SphereGeometry(0.058, 8, 8);
      petalGeo.scale(1, 0.35, 1.35);

      flowerAnchorPts.forEach((pt, idx) => {
        const clusterCount = 2 + (idx % 2);
        for (let c = 0; c < clusterCount; c++) {
          const flower = new THREE.Group();
          flower.position.set(
            pt.x + (Math.random() - 0.5) * 0.38,
            pt.y + (Math.random() - 0.5) * 0.3,
            pt.z + (Math.random() - 0.5) * 0.38
          );
          flower.rotation.set(
            (Math.random() - 0.5) * 1.4,
            Math.random() * Math.PI * 2,
            (Math.random() - 0.5) * 1.4
          );
          const isMai = (idx + c) % 4 === 0;
          const pMat = isMai ? maiMat : pinkMat;
          for (let p = 0; p < 5; p++) {
            const ang = (p * Math.PI * 2) / 5;
            const petal = new THREE.Mesh(petalGeo, pMat);
            petal.position.set(Math.cos(ang) * 0.068, 0, Math.sin(ang) * 0.068);
            petal.rotation.y = -ang;
            flower.add(petal);
          }
          const pistil = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), centerMat);
          flower.add(pistil);
          const sc = 0.8 + Math.random() * 0.55;
          flower.scale.setScalar(sc);
          this.tetGroup.add(flower);
        }
      });

      // 2 Đèn lồng đỏ 3D treo đung đưa trên cành đào
      this.tetLanterns = [];
      const lanternSpecs = [
        new THREE.Vector3(-1.58, 2.75, 0.35),
        new THREE.Vector3(1.52, 3.25, 0.25)
      ];
      lanternSpecs.forEach((pos) => {
        const lg = new THREE.Group();
        lg.position.copy(pos);

        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 6), this.matGoldBright);
        cord.position.y = -0.14;
        lg.add(cord);

        const body = new THREE.Mesh(
          new THREE.SphereGeometry(0.22, 20, 16),
          new THREE.MeshStandardMaterial({
            color: "#d6182c",
            emissive: "#ff334b",
            emissiveIntensity: 1.35,
            roughness: 0.3
          })
        );
        body.scale.set(1, 1.18, 1);
        body.position.y = -0.45;
        lg.add(body);

        const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.05, 16), this.matGoldBright);
        capTop.position.y = -0.21;
        const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.05, 16), this.matGoldBright);
        capBot.position.y = -0.7;
        const tassel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.015, 0.045, 0.28, 10),
          new THREE.MeshStandardMaterial({ color: "#d6182c", emissive: "#5e0914" })
        );
        tassel.position.y = -0.86;
        lg.add(capTop, capBot, tassel);

        const lLight = new THREE.PointLight("#ff6e54", 4.5, 5, 1.6);
        lLight.position.y = -0.45;
        lg.add(lLight);

        this.tetGroup.add(lg);
        this.tetLanterns.push(lg);
      });

      // 4 Điểm neo 3D thật cho 4 món quà Tết tương tác
      this.tetAnchors = [
        new THREE.Vector3(-1.35, 3.05, 0.55), // Bao Lì Xì Đỏ Thắm
        new THREE.Vector3(1.52, 2.8, 0.45),   // Đèn Lồng Giao Thừa
        new THREE.Vector3(-0.75, 3.85, 0.25), // Quẻ Xuân May Mắn
        new THREE.Vector3(0.85, 1.85, 0.65)   // Túi Gấm Sum Vầy
      ];

      this.scene.add(this.tetGroup);
    }

    /* -------------------- 4. TUYẾT RƠI, CÁNH HOA & PHÁO HOA 3D -------------------- */
    buildWeatherAndParticles() {
      // Tuyết 3D rơi trong không gian thật
      const snowCount = 260;
      const snowPos = new Float32Array(snowCount * 3);
      this.snowVelocities = [];
      for (let i = 0; i < snowCount; i++) {
        snowPos[i * 3] = (Math.random() - 0.5) * 18;
        snowPos[i * 3 + 1] = Math.random() * 11 - 1.5;
        snowPos[i * 3 + 2] = (Math.random() - 0.5) * 14;
        this.snowVelocities.push({
          y: 0.012 + Math.random() * 0.02,
          phase: Math.random() * Math.PI * 2
        });
      }
      const snowGeo = new THREE.BufferGeometry();
      snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
      this.snowPoints = new THREE.Points(
        snowGeo,
        new THREE.PointsMaterial({
          color: "#ffffff",
          size: 0.16,
          map: this.glowSprite,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      this.scene.add(this.snowPoints);

      // Cánh hoa đào 3D rơi lả tả cho chế độ Tết
      const petalCount = 120;
      const petalPos = new Float32Array(petalCount * 3);
      this.petalVelocities = [];
      for (let i = 0; i < petalCount; i++) {
        petalPos[i * 3] = (Math.random() - 0.5) * 16;
        petalPos[i * 3 + 1] = Math.random() * 10 - 1;
        petalPos[i * 3 + 2] = (Math.random() - 0.5) * 12;
        this.petalVelocities.push({
          y: 0.015 + Math.random() * 0.018,
          x: -0.008 - Math.random() * 0.01,
          phase: Math.random() * Math.PI * 2
        });
      }
      const petalGeo = new THREE.BufferGeometry();
      petalGeo.setAttribute("position", new THREE.BufferAttribute(petalPos, 3));
      this.petalPoints = new THREE.Points(
        petalGeo,
        new THREE.PointsMaterial({
          color: "#ffacc5",
          size: 0.2,
          map: this.glowSprite,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      this.scene.add(this.petalPoints);

      // Hạt nổ pháo hoa & mở hộp quà 3D
      this.maxBurst = 900;
      this.burstPos = new Float32Array(this.maxBurst * 3);
      this.burstCol = new Float32Array(this.maxBurst * 3);
      this.burstMeta = [];
      for (let i = 0; i < this.maxBurst; i++) {
        this.burstPos[i * 3 + 1] = -999;
        this.burstMeta.push({ active: false, vx: 0, vy: 0, vz: 0, life: 0, decay: 0.02 });
      }
      const burstGeo = new THREE.BufferGeometry();
      burstGeo.setAttribute("position", new THREE.BufferAttribute(this.burstPos, 3));
      burstGeo.setAttribute("color", new THREE.BufferAttribute(this.burstCol, 3));
      this.burstPoints = new THREE.Points(
        burstGeo,
        new THREE.PointsMaterial({
          size: 0.24,
          map: this.glowSprite,
          vertexColors: true,
          transparent: true,
          opacity: 0.95,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      this.scene.add(this.burstPoints);

      this.rockets = [];
      this.lastAutoFirework = 0;

      // Bụi đom đóm vàng kim huyền ảo lơ lửng quanh không gian 3D
      const magicCount = 95;
      const magicPos = new Float32Array(magicCount * 3);
      this.magicMeta = [];
      for (let i = 0; i < magicCount; i++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = 1.6 + Math.random() * 3.8;
        const y = -1.2 + Math.random() * 5.2;
        magicPos[i * 3] = Math.cos(ang) * rad;
        magicPos[i * 3 + 1] = y;
        magicPos[i * 3 + 2] = Math.sin(ang) * rad;
        this.magicMeta.push({ ang, rad, y, speed: 0.15 + Math.random() * 0.25, phase: Math.random() * 6.28 });
      }
      const magicGeo = new THREE.BufferGeometry();
      magicGeo.setAttribute("position", new THREE.BufferAttribute(magicPos, 3));
      this.magicPoints = new THREE.Points(
        magicGeo,
        new THREE.PointsMaterial({
          color: "#ffe49e",
          size: 0.14,
          map: this.glowSprite,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      this.scene.add(this.magicPoints);

      // Sao băng trên bầu trời đêm
      this.shootingStar = new THREE.Mesh(
        new THREE.ConeGeometry(0.03, 1.4, 6),
        new THREE.MeshBasicMaterial({ color: "#fff6d6", transparent: true, opacity: 0.0, fog: false })
      );
      this.shootingStar.rotation.z = Math.PI * 0.68;
      this.scene.add(this.shootingStar);
      this.shootingStarState = { active: false, nextAt: 4.5, life: 0 };
    }

    spawnBurst3D(worldPos, count = 90, heartShape = false) {
      const palette = [
        new THREE.Color("#ffe599"),
        new THREE.Color("#ff7096"),
        new THREE.Color("#fff4d4"),
        new THREE.Color("#ff3b6b"),
        new THREE.Color("#ffc65c")
      ];
      let spawned = 0;
      for (let i = 0; i < this.maxBurst && spawned < count; i++) {
        const m = this.burstMeta[i];
        if (m.active) continue;

        let vx, vy, vz;
        if (heartShape) {
          const t = (spawned / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
          const spd = 0.0085 + Math.random() * 0.0025;
          vx = hx * spd;
          vy = hy * spd;
          vz = (Math.random() - 0.5) * 0.03;
        } else {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const spd = 0.045 + Math.random() * 0.095;
          vx = Math.sin(phi) * Math.cos(theta) * spd;
          vy = Math.cos(phi) * spd;
          vz = Math.sin(phi) * Math.sin(theta) * spd;
        }

        this.burstPos[i * 3] = worldPos.x;
        this.burstPos[i * 3 + 1] = worldPos.y;
        this.burstPos[i * 3 + 2] = worldPos.z;

        const c = palette[spawned % palette.length];
        this.burstCol[i * 3] = c.r;
        this.burstCol[i * 3 + 1] = c.g;
        this.burstCol[i * 3 + 2] = c.b;

        m.active = true;
        m.vx = vx;
        m.vy = vy;
        m.vz = vz;
        m.life = 1;
        m.decay = 0.011 + Math.random() * 0.012;
        spawned++;
      }
    }

    spawnBurstAtScreen(screenX, screenY, heartShape = false) {
      const ndc = new THREE.Vector2(
        (screenX / this.width) * 2 - 1,
        -(screenY / this.height) * 2 + 1
      );
      const vec = new THREE.Vector3(ndc.x, ndc.y, 0.5).unproject(this.camera);
      const dir = vec.sub(this.camera.position).normalize();
      const target = this.camera.position.clone().add(dir.multiplyScalar(7.5));
      this.spawnBurst3D(target, heartShape ? 110 : 75, heartShape);
    }

    launchFirework(heart = false) {
      this.rockets.push({
        pos: new THREE.Vector3((Math.random() - 0.5) * 6.5, -1.6, -2 - Math.random() * 3.5),
        vel: new THREE.Vector3((Math.random() - 0.5) * 0.03, 0.14 + Math.random() * 0.04, 0),
        targetY: 2.2 + Math.random() * 2.2,
        heart
      });
    }

    /* -------------------- CHUYỂN CHẾ ĐỘ & MỞ HỘP QUÀ 3D -------------------- */
    setMode(mode) {
      this.mode = mode;
      const isChristmasMood = mode === "intro" || mode === "christmas";
      this.giftGroup.visible = mode === "intro";
      this.xmasGroup.visible = mode === "christmas";
      this.tetGroup.visible = mode === "tet";
      this.xmasBackdropGroup.visible = isChristmasMood;
      this.tetBackdropGroup.visible = mode === "tet";
      this.snowPoints.visible = isChristmasMood;
      this.petalPoints.visible = mode === "tet";

      if (mode === "tet") {
        this.scene.background.set("#14040c");
        this.scene.fog.color.set("#1f0610");
        this.floor.material.color.set("#120409");
        this.skyUniforms.uTopColor.value.set("#0d020b");
        this.skyUniforms.uMidColor.value.set("#2b0716");
        this.skyUniforms.uHorizonColor.value.set("#4a111c");
        this.skyUniforms.uAuroraMix.value = 0.0;
        this.skyUniforms.uCloudMix.value = 1.0;
        this.rimLight.color.set("#ff5e78");
        this.bloomPass.strength = 0.28;
      } else {
        this.scene.background.set("#050a18");
        this.scene.fog.color.set("#081226");
        this.floor.material.color.set("#0a101e");
        this.skyUniforms.uTopColor.value.set("#030816");
        this.skyUniforms.uMidColor.value.set("#091933");
        this.skyUniforms.uHorizonColor.value.set("#12243e");
        this.skyUniforms.uAuroraMix.value = 1.0;
        this.skyUniforms.uCloudMix.value = 0.0;
        this.rimLight.color.set("#6db7ff");
        this.bloomPass.strength = 0.24;
      }

      if (mode === "intro") {
        this.controls.minDistance = 3.2;
        this.controls.maxDistance = 11.5;
        this.controls.target.set(0, -0.15, 0);
        this.camera.position.set(-2.6, 1.9, 5.8);
      } else {
        this.controls.minDistance = 3.8;
        this.controls.maxDistance = 19.0;
        this.controls.target.set(0, 0.72, 0);
        this.camera.position.set(0, 2.25, 9.2);
      }
      this.controls.autoRotate = this.userAutoRotate && !this.isOpeningBox;
      this.controls.update();
    }

    resetCameraView() {
      if (this.mode === "intro") {
        this.controls.target.set(0, -0.15, 0);
        this.camera.position.set(-2.6, 1.9, 5.8);
      } else {
        this.controls.target.set(0, 0.72, 0);
        this.camera.position.set(0, 2.25, 9.2);
      }
      this.controls.update();
    }

    setAutoRotate(enabled) {
      this.userAutoRotate = Boolean(enabled);
      if (!this.isUserInteracting && !this.isOpeningBox) {
        this.controls.autoRotate = this.userAutoRotate;
      }
    }

    openGiftBox(onComplete) {
      if (this.isOpeningBox) return;
      this.isOpeningBox = true;
      this.openProgress = 0;
      this.controls.autoRotate = false;
      this.controls.target.set(0, 0.05, 0);
      this.camera.position.set(-1.3, 2.45, 5.1);
      this.controls.update();
      this.spawnBurst3D(new THREE.Vector3(0, 0.5, 0), 140, true);

      setTimeout(() => {
        if (onComplete) onComplete();
      }, 1250);
    }

    /* -------------------- CHIẾU TỌA ĐỘ 3D LÊN MÀN HÌNH CHO NÚT QUÀ -------------------- */
    getProjectedGiftAnchors(season) {
      const anchors = season === "tet" ? this.tetAnchors : this.xmasAnchors;
      const group = season === "tet" ? this.tetGroup : this.xmasGroup;
      if (!anchors || !group) return [];

      group.updateMatrixWorld(true);
      this.camera.updateMatrixWorld(true);

      return anchors.map((localPos) => {
        const worldPos = localPos.clone().applyMatrix4(group.matrixWorld);
        const projected = worldPos.project(this.camera);
        return {
          x: (projected.x * 0.5 + 0.5) * 100,
          y: (-projected.y * 0.5 + 0.5) * 100,
          visible: projected.z < 1
        };
      });
    }

    /* -------------------- VÒNG LẶP RENDER 60FPS -------------------- */
    animate = () => {
      requestAnimationFrame(this.animate);
      const dt = Math.min(this.clock.getDelta(), 0.05);
      const t = this.clock.elapsedTime;
      if (this.skyUniforms) {
        this.skyUniforms.uTime.value = t;
      }

      // Chuyển động xe tuần lộc trên bầu trời đêm Noel
      if (this.santaGroup && this.xmasBackdropGroup.visible) {
        const sAng = t * 0.18;
        this.santaGroup.position.set(
          Math.cos(sAng) * 16,
          7.2 + Math.sin(t * 1.3) * 0.55,
          Math.sin(sAng) * 16 - 4
        );
        this.santaGroup.rotation.y = -sAng + Math.PI / 2;
      }

      // Khói ấm từ ống khói nhà gỗ
      if (this.chimneySmoke && this.xmasBackdropGroup.visible) {
        this.chimneySmoke.forEach((item) => {
          const cycle = (t * 0.45 + item.phase) % 1;
          item.sprite.position.set(
            -1.55 + Math.sin(t * 1.4 + item.phase) * 0.14 + cycle * 0.25,
            -0.78 + cycle * 2.1,
            -0.75 + Math.cos(t * 1.1 + item.phase) * 0.08
          );
          item.sprite.scale.setScalar(0.16 + cycle * 0.45);
          item.sprite.material.opacity = Math.sin(cycle * Math.PI) * 0.24;
        });
      }

      // Đèn trời bay lên nhẹ nhàng trong nền Tết
      if (this.skyLanterns && this.tetBackdropGroup.visible) {
        for (const sl of this.skyLanterns) {
          sl.mesh.position.y += sl.speed;
          sl.mesh.position.x += Math.sin(t * 0.7 + sl.phase) * 0.004;
          if (sl.mesh.position.y > 12) {
            sl.mesh.position.y = -1.2;
          }
        }
      }

      // Cập nhật OrbitControls mượt mà (xoay 360°, zoom, pan tự do)
      this.controls.update();

      // Hiệu ứng hộp quà 3D
      if (this.mode === "intro") {
        this.boxAssembly.position.y = Math.sin(t * 1.8) * 0.06;
        if (this.introHaloRing) {
          this.introHaloRing.rotation.z = t * 0.35;
        }
        if (this.isOpeningBox) {
          this.openProgress = Math.min(1, this.openProgress + dt * 1.15);
          const ease = 1 - Math.pow(1 - this.openProgress, 3);
          this.lidPivot.rotation.x = -ease * 1.85;
          this.lidPivot.position.y = 0.94 + ease * 0.45;
          this.boxInnerLight.intensity = ease * 18;
        }
      }

      // Hiệu ứng cây thông Noel
      if (this.mode === "christmas") {
        this.xmasStar.rotation.y = t * 0.85;
        if (this.xmasStarHalo) {
          this.xmasStarHalo.rotation.x = Math.sin(t * 0.9) * 0.4;
          this.xmasStarHalo.rotation.y = -t * 0.6;
        }
        this.xmasBulbs.forEach((b) => {
          b.mesh.material.emissiveIntensity = 1.2 + 0.95 * Math.sin(t * 3 + b.phase);
        });
        if (this.xmasFlames) {
          this.xmasFlames.forEach((f) => {
            const flicker = 0.85 + 0.25 * Math.sin(t * 8 + f.phase);
            f.mesh.scale.set(1, flicker, 1);
          });
        }
      }

      // Hiệu ứng cành đào Tết & pháo hoa
      if (this.mode === "tet") {
        this.tetLanterns.forEach((l, idx) => {
          l.rotation.z = Math.sin(t * 2 + idx) * 0.09;
        });
        if (this.tetCharms) {
          this.tetCharms.forEach((ch, idx) => {
            ch.rotation.z = Math.sin(t * 1.8 + idx * 0.9) * 0.07;
          });
        }
        if (this.waterLotuses) {
          this.waterLotuses.forEach((wl) => {
            wl.mesh.position.y = wl.baseY + Math.sin(t * 1.6 + wl.phase) * 0.028;
            wl.mesh.rotation.y = t * 0.2 + wl.phase;
            if (wl.ripple) {
              const rc = (t * 0.42 + wl.phase * 0.2) % 1;
              wl.ripple.scale.setScalar(0.85 + rc * 1.9);
              wl.ripple.material.opacity = (1 - rc) * 0.32;
            }
          });
        }
        if (t - this.lastAutoFirework > 2.3) {
          this.lastAutoFirework = t;
          this.launchFirework(Math.random() < 0.28);
        }
      }

      // Đom đóm vàng kim bay xoắn nhẹ quanh tâm
      if (this.magicPoints) {
        const mArr = this.magicPoints.geometry.attributes.position.array;
        for (let i = 0; i < this.magicMeta.length; i++) {
          const m = this.magicMeta[i];
          const a = m.ang + t * m.speed;
          mArr[i * 3] = Math.cos(a) * m.rad;
          mArr[i * 3 + 1] = m.y + Math.sin(t * 1.2 + m.phase) * 0.22;
          mArr[i * 3 + 2] = Math.sin(a) * m.rad;
        }
        this.magicPoints.geometry.attributes.position.needsUpdate = true;
      }

      // Sao băng lướt qua bầu trời
      if (this.shootingStar) {
        const st = this.shootingStarState;
        if (!st.active && t > st.nextAt) {
          st.active = true;
          st.life = 0;
          this.shootingStar.position.set(-14 + Math.random() * 8, 12 + Math.random() * 3, -24);
        } else if (st.active) {
          st.life += dt;
          this.shootingStar.position.x += dt * 16;
          this.shootingStar.position.y -= dt * 7.5;
          this.shootingStar.material.opacity = Math.sin(Math.min(1, st.life / 1.1) * Math.PI) * 0.85;
          if (st.life >= 1.1) {
            st.active = false;
            st.nextAt = t + 6 + Math.random() * 7;
            this.shootingStar.material.opacity = 0;
          }
        }
      }

      // Tuyết rơi 3D
      if (this.snowPoints.visible) {
        const arr = this.snowPoints.geometry.attributes.position.array;
        for (let i = 0; i < this.snowVelocities.length; i++) {
          const v = this.snowVelocities[i];
          arr[i * 3 + 1] -= v.y;
          arr[i * 3] += Math.sin(t + v.phase) * 0.005;
          if (arr[i * 3 + 1] < -1.6) {
            arr[i * 3 + 1] = 8.5;
            arr[i * 3] = (Math.random() - 0.5) * 18;
          }
        }
        this.snowPoints.geometry.attributes.position.needsUpdate = true;
      }

      // Cánh hoa đào rơi 3D
      if (this.petalPoints.visible) {
        const arr = this.petalPoints.geometry.attributes.position.array;
        for (let i = 0; i < this.petalVelocities.length; i++) {
          const v = this.petalVelocities[i];
          arr[i * 3 + 1] -= v.y;
          arr[i * 3] += v.x + Math.sin(t * 1.4 + v.phase) * 0.006;
          if (arr[i * 3 + 1] < -1.6 || arr[i * 3] < -9) {
            arr[i * 3 + 1] = 8;
            arr[i * 3] = (Math.random() - 0.3) * 16;
          }
        }
        this.petalPoints.geometry.attributes.position.needsUpdate = true;
      }

      // Cập nhật tên lửa pháo hoa 3D (kèm đuôi tia sáng khi bay lên)
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.pos.add(r.vel);
        r.vel.y -= 0.0022;
        if (Math.random() < 0.7) {
          this.spawnBurst3D(r.pos, 2, false);
        }
        if (r.pos.y >= r.targetY || r.vel.y <= 0.02) {
          this.spawnBurst3D(r.pos, r.heart ? 130 : 95, r.heart);
          this.rockets.splice(i, 1);
        }
      }

      // Cập nhật hạt nổ 3D
      let burstDirty = false;
      for (let i = 0; i < this.maxBurst; i++) {
        const m = this.burstMeta[i];
        if (!m.active) continue;
        burstDirty = true;
        this.burstPos[i * 3] += m.vx;
        this.burstPos[i * 3 + 1] += m.vy;
        this.burstPos[i * 3 + 2] += m.vz;
        m.vy -= 0.0014;
        m.vx *= 0.985;
        m.vz *= 0.985;
        m.life -= m.decay;
        if (m.life <= 0) {
          m.active = false;
          this.burstPos[i * 3 + 1] = -999;
        }
      }
      if (burstDirty) {
        this.burstPoints.geometry.attributes.position.needsUpdate = true;
        this.burstPoints.geometry.attributes.color.needsUpdate = true;
      }

      // Cập nhật vị trí nút quà bám theo tọa độ 3D thật
      if (this.onFrameAnchors && this.mode !== "intro") {
        this.onFrameAnchors(this.getProjectedGiftAnchors(this.mode));
      }

      this.composer.render();
    };

    bindResize() {
      window.addEventListener("resize", () => {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.camera.aspect = this.width / this.height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.width, this.height);
        this.composer.setSize(this.width, this.height);
      });
    }
  }

  window.LuxuryScene3D = LuxuryScene3D;
})();
