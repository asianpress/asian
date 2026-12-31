/* =========================================================
   2D CANVAS + THREE.JS 3D CUSTOMIZER ENGINE
   ========================================================= */
let currentProduct = 'mug';
let uploadedImg = null;
let isDragging = false;
let dragStart = { x: 0, y: 0 };
let previewMode = '2d';
let threeInitialized = false;
let scene, camera, renderer, productGroup, artworkTexture = null;
let autoRotate = true, is3DDragging = false, prevPointer = { x: 0, y: 0 };
let targetRot = { x: 0.2, y: 0.35 }, targetZoom = 5.2;

const artworkCanvas = document.getElementById('artwork-canvas');
const artCtx = artworkCanvas.getContext('2d');

function renderProductButtons() {
    const box = document.getElementById('product-buttons');
    if (!box) return;
    box.innerHTML = Object.entries(CUSTOMIZABLE_PRODUCTS).map(([key, p]) => `
        <button type="button" onclick="selectProduct('${key}')" data-product="${key}"
                class="prod-btn border border-slate-200 hover:border-brandNavy rounded-xl p-2 text-center font-bold text-xs transition">
            <div class="text-xl mb-0.5">${p.icon}</div>
            <div class="truncate">${p.name.replace(' print', '')}</div>
            <div class="text-[10px] font-semibold">Rs. ${p.price}</div>
        </button>
    `).join('');
}

function selectProduct(prod) {
    currentProduct = CUSTOMIZABLE_PRODUCTS[prod] ? prod : 'mug';
    document.querySelectorAll('.prod-btn').forEach(btn => {
        btn.className = btn.dataset.product === currentProduct
            ? 'prod-btn border-2 border-brandRed bg-red-50 text-brandRed rounded-xl p-2 text-center font-bold text-xs transition'
            : 'prod-btn border border-slate-200 hover:border-brandNavy rounded-xl p-2 text-center font-bold text-xs transition';
    });
    updateOrderTotal();
    updateMockup();
}

function updateOrderTotal() {
    const base = CUSTOMIZABLE_PRODUCTS[currentProduct].price;
    const upsell = document.getElementById('upsell-keyring').checked ? 150 : 0;
    const total = base + upsell;
    document.getElementById('order-total-display').textContent = `Rs. ${total}`;
    return total;
}

document.getElementById('photo-upload').addEventListener('change', function (e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
        const img = new Image();
        img.onload = () => {
            uploadedImg = img;
            const hint = document.getElementById('photo-meta-hint');
            const mp = ((img.width * img.height) / 1e6).toFixed(1);
            const quality = (img.width >= 1000 && img.height >= 1000) ? 'Print-Ready HD' : 'Standard (OK for small prints)';
            if (hint) hint.textContent = `Loaded: ${img.width}×${img.height}px (${mp} MP) • ${quality}`;
            resetPhotoControls();
            showToast(`Photo loaded (${img.width}×${img.height}px) • Original quality preserved.`);
        };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
});

function resetPhotoControls() {
    document.getElementById('photo-zoom').value = 1;
    document.getElementById('photo-pan-x').value = 0;
    document.getElementById('photo-pan-y').value = 0;
    updateMockup();
}

function clearPhoto() {
    uploadedImg = null;
    document.getElementById('photo-upload').value = '';
    updateMockup();
}



function toggleCustomText() {
    const enabled = document.getElementById('cust-text-enabled')?.checked;
    const controls = document.getElementById('cust-text-controls');
    if (controls) controls.classList.toggle('hidden', !enabled);
    updateMockup();
}

function clearCustomText() {
    const input = document.getElementById('cust-text');
    if (input) input.value = '';
    updateMockup();
}

function updateMockup() {
    const zoom = parseFloat(document.getElementById('photo-zoom').value);
    document.getElementById('zoom-val').textContent = zoom.toFixed(2) + 'x';

    renderArtworkCanvas();
    if (!threeInitialized) initThreeJS();
    else sync3DProductAndTexture();
}

function renderArtworkCanvas() {
    const textEnabled = Boolean(document.getElementById('cust-text-enabled')?.checked);
    const text = textEnabled ? (document.getElementById('cust-text')?.value || '').trim() : '';
    const textColor = document.getElementById('cust-text-color')?.value || '#0f172a';
    const zoom = parseFloat(document.getElementById('photo-zoom').value);
    const panX = parseFloat(document.getElementById('photo-pan-x').value);
    const panY = parseFloat(document.getElementById('photo-pan-y').value);
    const W = artworkCanvas.width, H = artworkCanvas.height;

    artCtx.clearRect(0, 0, W, H);
    artCtx.fillStyle = '#ffffff';
    artCtx.fillRect(0, 0, W, H);

    // Full-bleed photo framing when no text is added
    const hasText = text.length > 0;
    const padX = hasText ? 64 : 0;
    const topY = hasText ? 48 : 0;
    const pw = W - padX * 2;
    const ph = hasText ? H - 220 : H;

    artCtx.save();
    artCtx.beginPath();
    artCtx.roundRect(padX, topY, pw, ph, hasText ? 24 : 0);
    artCtx.clip();

    if (uploadedImg) {
        const aspect = uploadedImg.width / uploadedImg.height;
        let dw = pw * zoom;
        let dh = dw / aspect;
        if (dh < ph * zoom) { dh = ph * zoom; dw = dh * aspect; }
        const scalePan = W / 300;
        artCtx.drawImage(
            uploadedImg,
            padX + (pw - dw) / 2 + panX * scalePan,
            topY + (ph - dh) / 2 + panY * scalePan,
            dw,
            dh
        );
    } else {
        const grad = artCtx.createLinearGradient(0, 0, W, H);
        grad.addColorStop(0, '#f8fafc');
        grad.addColorStop(1, '#e2e8f0');
        artCtx.fillStyle = grad;
        artCtx.fillRect(padX, topY, pw, ph);
        artCtx.fillStyle = '#475569';
        artCtx.font = '700 36px Inter, sans-serif';
        artCtx.textAlign = 'center';
        artCtx.fillText('Upload Photo for 3D Preview', W / 2, topY + ph / 2 - 12);
        artCtx.fillStyle = '#94a3b8';
        artCtx.font = '600 22px Inter, sans-serif';
        artCtx.fillText('No pre-text • Clean full-bleed framing', W / 2, topY + ph / 2 + 30);
    }
    artCtx.restore();

    if (hasText) {
        artCtx.fillStyle = textColor;
        artCtx.font = '800 58px "Noto Sans Devanagari", Inter, sans-serif';
        artCtx.textAlign = 'center';
        artCtx.fillText(text, W / 2, H - 76, W - 72);
    }
    if (artworkTexture) artworkTexture.needsUpdate = true;
}

function setPreviewMode() {
    previewMode = '3d';
    if (!threeInitialized) initThreeJS();
    else { resize3DRenderer(); sync3DProductAndTexture(); }
}

function set3DCameraPreset(preset) {
    if (preset === 'front') { targetRot = { x: 0.05, y: 0 }; targetZoom = 4.9; }
    else if (preset === 'top') { targetRot = { x: 0.88, y: 0.25 }; targetZoom = 5.6; }
    else { targetRot = { x: 0.2, y: 0.38 }; targetZoom = 5.2; }
}

function initThreeJS() {
    const container = document.getElementById('threejs-container');
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe2e8f0);
    const w = container.clientWidth || 460, h = container.clientHeight || 390;
    camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
    camera.position.set(0, 0.55, targetZoom);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.65));
    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.95);
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xfacc15, 0.35);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const floor = new THREE.Mesh(
        new THREE.CircleGeometry(4.2, 48),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.45;
    scene.add(floor);

    productGroup = new THREE.Group();
    scene.add(productGroup);

    artworkTexture = new THREE.CanvasTexture(artworkCanvas);
    artworkTexture.anisotropy = 4;
    renderArtworkCanvas();
    sync3DProductAndTexture();

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', e => { is3DDragging = true; prevPointer = { x: e.clientX, y: e.clientY }; });
    let pinchDist = 0;
    dom.addEventListener('touchstart', e => {
        if (e.touches.length === 2) {
            is3DDragging = false;
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            pinchDist = Math.hypot(dx, dy);
            return;
        }
        if (!e.touches.length) return;
        is3DDragging = true;
        prevPointer = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });
    window.addEventListener('touchmove', e => {
        if (e.touches.length === 2 && pinchDist > 0) {
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            const d = Math.hypot(dx, dy);
            targetZoom = Math.max(3.2, Math.min(8.5, targetZoom + (pinchDist - d) * 0.015));
            pinchDist = d;
            return;
        }
        if (!is3DDragging || !e.touches.length) return;
        const t = e.touches[0];
        targetRot.y += (t.clientX - prevPointer.x) * 0.012;
        targetRot.x = Math.max(-0.85, Math.min(1.05, targetRot.x + (t.clientY - prevPointer.y) * 0.01));
        prevPointer = { x: t.clientX, y: t.clientY };
    }, { passive: true });
    window.addEventListener('touchend', () => { is3DDragging = false; pinchDist = 0; });
    dom.addEventListener('wheel', e => {
        e.preventDefault();
        targetZoom = Math.max(3.2, Math.min(8.5, targetZoom + e.deltaY * 0.004));
    }, { passive: false });
    window.addEventListener('mousemove', e => {
        if (!is3DDragging) return;
        targetRot.y += (e.clientX - prevPointer.x) * 0.012;
        targetRot.x = Math.max(-0.85, Math.min(1.05, targetRot.x + (e.clientY - prevPointer.y) * 0.01));
        prevPointer = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('mouseup', () => { is3DDragging = false; });
    window.addEventListener('resize', resize3DRenderer);

    threeInitialized = true;
    animate3D();
}

function resize3DRenderer() {
    if (!threeInitialized) return;
    const c = document.getElementById('threejs-container');
    camera.aspect = (c.clientWidth || 460) / (c.clientHeight || 390);
    camera.updateProjectionMatrix();
    renderer.setSize(c.clientWidth || 460, c.clientHeight || 390);
}

function buildMugMesh(artMat, ceramicMat) {
    const pts = [
        new THREE.Vector2(0.0, -1.05),
        new THREE.Vector2(0.88, -1.05),
        new THREE.Vector2(0.98, -0.85),
        new THREE.Vector2(1.02, 0.85),
        new THREE.Vector2(0.96, 1.05),
        new THREE.Vector2(0.84, 1.05),
        new THREE.Vector2(0.80, -0.82),
        new THREE.Vector2(0.0, -0.82)
    ];
    const outer = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), artMat);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.11, 18, 36, Math.PI * 1.15), ceramicMat);
    handle.position.set(0.96, 0.02, 0);
    handle.rotation.z = -Math.PI / 2.15;
    const g = new THREE.Group();
    g.add(outer, handle);
    return g;
}

function buildBottleMesh(artMat, metalMat) {
    const pts = [
        new THREE.Vector2(0.0, -1.35),
        new THREE.Vector2(0.46, -1.35),
        new THREE.Vector2(0.48, 0.55),
        new THREE.Vector2(0.24, 0.92),
        new THREE.Vector2(0.22, 1.15),
        new THREE.Vector2(0.27, 1.15),
        new THREE.Vector2(0.27, 1.42),
        new THREE.Vector2(0.0, 1.42)
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 44), artMat);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.28, 32), metalMat);
    cap.position.y = 1.32;
    const g = new THREE.Group();
    g.add(body, cap);
    return g;
}

function buildTShirtMesh(artMat, fabricMat) {
    const shape = new THREE.Shape();
    shape.moveTo(-0.55, 1.05);
    shape.lineTo(0.55, 1.05);
    shape.lineTo(1.35, 0.55);
    shape.lineTo(1.05, 0.05);
    shape.lineTo(0.72, 0.28);
    shape.lineTo(0.75, -1.15);
    shape.lineTo(-0.75, -1.15);
    shape.lineTo(-0.72, 0.28);
    shape.lineTo(-1.05, 0.05);
    shape.lineTo(-1.35, 0.55);
    shape.closePath();
    const geom = new THREE.ExtrudeGeometry(shape, { depth: 0.36, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.04, bevelSegments: 3 });
    geom.center();
    const shirt = new THREE.Mesh(geom, fabricMat);
    const chestPrint = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), artMat);
    chestPrint.position.set(0, 0.08, 0.26);
    const g = new THREE.Group();
    g.add(shirt, chestPrint);
    return g;
}

function buildCapMesh(artMat, fabricMat) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.95, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.55), artMat);
    dome.position.y = -0.15;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.08, 0.09, 36, 1, false, -0.35, Math.PI * 1.15), fabricMat);
    brim.position.set(0, -0.18, 0.28);
    brim.rotation.x = 0.14;
    const g = new THREE.Group();
    g.add(dome, brim);
    return g;
}

function buildFrameMesh(artMat, woodMat) {
    const g = new THREE.Group();
    const back = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.05), artMat);
    back.position.z = 0.05;
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.18, 0.18), woodMat); top.position.set(0, 1.08, 0.08);
    const bot = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.18, 0.18), woodMat); bot.position.set(0, -1.08, 0.08);
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.34, 0.18), woodMat); left.position.set(-1.03, 0, 0.08);
    const right = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.34, 0.18), woodMat); right.position.set(1.03, 0, 0.08);
    g.add(back, top, bot, left, right);
    return g;
}

function buildKeyringMesh(artMat, metalMat) {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 16, 32), metalMat);
    ring.position.set(0, 1.05, 0);
    const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.14, 36), artMat);
    tag.rotation.x = Math.PI / 2;
    tag.position.set(0, 0.05, 0);
    g.add(ring, tag);
    return g;
}

function buildCushionMesh(artMat, fabricMat) {
    const w = 1.95, h = 1.85, r = 0.28;
    const shape = new THREE.Shape();
    shape.moveTo(-w/2 + r, -h/2);
    shape.lineTo(w/2 - r, -h/2);
    shape.quadraticCurveTo(w/2, -h/2, w/2, -h/2 + r);
    shape.lineTo(w/2, h/2 - r);
    shape.quadraticCurveTo(w/2, h/2, w/2 - r, h/2);
    shape.lineTo(-w/2 + r, h/2);
    shape.quadraticCurveTo(-w/2, h/2, -w/2, h/2 - r);
    shape.lineTo(-w/2, -h/2 + r);
    shape.quadraticCurveTo(-w/2, -h/2, -w/2 + r, -h/2);
    const geom = new THREE.ExtrudeGeometry(shape, {
        depth: 0.48,
        bevelEnabled: true,
        bevelThickness: 0.18,
        bevelSize: 0.12,
        bevelSegments: 5
    });
    geom.center();
    const pillow = new THREE.Mesh(geom, fabricMat);
    const frontArt = new THREE.Mesh(new THREE.PlaneGeometry(1.88, 1.78), artMat);
    frontArt.position.set(0, 0, 0.43);
    const seam = new THREE.Mesh(new THREE.BoxGeometry(2.16, 1.98, 0.05), fabricMat);
    seam.position.set(0, 0, 0);
    const g = new THREE.Group();
    g.add(pillow, frontArt, seam);
    return g;
}

function sync3DProductAndTexture() {
    if (!productGroup) return;
    while (productGroup.children.length) productGroup.remove(productGroup.children[0]);
    const artMat = new THREE.MeshStandardMaterial({ map: artworkTexture, roughness: 0.35 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.25, roughness: 0.5 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.25 });

    if (currentProduct === 'mug') productGroup.add(buildMugMesh(artMat, whiteMat));
    else if (currentProduct === 'bottle') productGroup.add(buildBottleMesh(artMat, metalMat));
    else if (currentProduct === 'tshirt') productGroup.add(buildTShirtMesh(artMat, whiteMat));
    else if (currentProduct === 'cap') productGroup.add(buildCapMesh(artMat, whiteMat));
    else if (currentProduct === 'frame') productGroup.add(buildFrameMesh(artMat, woodMat));
    else if (currentProduct === 'keyring') productGroup.add(buildKeyringMesh(artMat, metalMat));
    else {
        productGroup.add(buildCushionMesh(artMat, whiteMat));
    }
}

function animate3D() {
    requestAnimationFrame(animate3D);
    if (!renderer) return;
    if (autoRotate && !is3DDragging) targetRot.y += 0.008;
    productGroup.rotation.y += (targetRot.y - productGroup.rotation.y) * 0.1;
    productGroup.rotation.x += (targetRot.x - productGroup.rotation.x) * 0.1;
    camera.position.z += (targetZoom - camera.position.z) * 0.12;
    renderer.render(scene, camera);
}

function toggleAutoRotate() {
    autoRotate = !autoRotate;
    document.getElementById('btn-autorotate').textContent = `⟳ Auto-Rotate: ${autoRotate ? 'ON' : 'OFF'}`;
}

function reset3DView() { targetRot = { x: 0.2, y: 0.38 }; targetZoom = 5.2; }

function downloadMockup() {
    const link = document.createElement('a');
    link.download = `asianpress-${currentProduct}-${previewMode}.png`;
    link.href = renderer ? renderer.domElement.toDataURL('image/png') : artworkCanvas.toDataURL('image/png');
    link.click();
    showToast('Preview saved!');
}

function submitCustomizerOrder(e) {
    e.preventDefault();
    const prod = CUSTOMIZABLE_PRODUCTS[currentProduct];
    const name = document.getElementById('cust-ord-name').value.trim();
    const phone = document.getElementById('cust-ord-phone').value.trim();
    const address = document.getElementById('cust-ord-address').value.trim();
    const textEnabled = document.getElementById('cust-text-enabled')?.checked;
    const text = textEnabled ? (document.getElementById('cust-text').value.trim() || 'None') : 'None';
    const upsell = document.getElementById('upsell-keyring').checked ? 'Yes (+Rs. 150)' : 'No';
    const total = updateOrderTotal();

    openWhatsApp(
        `*CUSTOM ORDER - ASIAN PRINTING PRESS*\n` +
        `Product: ${prod.name} (${prod.ne})\nText: ${text}\nBundle Keyring: ${upsell}\nTotal: Rs. ${total}\n` +
        `Name: ${name}\nPhone: ${phone}\nAddress: ${address}`
    );
}

document.addEventListener('DOMContentLoaded', () => {
    renderProductButtons();
    const initial = new URLSearchParams(window.location.search).get('product') || 'mug';
    selectProduct(initial);
    if (typeof THREE !== 'undefined' && !threeInitialized) initThreeJS();
});