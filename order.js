/* =========================================================
   DYNAMIC ORDER FORM — Reads ?product= & builds fields
   ========================================================= */
function populateOrderProducts() {
    const sel = document.getElementById('po-product');
    if (!sel) return;

    const allProducts = [
        'Wedding Videography & Photography',
        ...Object.values(CUSTOMIZABLE_PRODUCTS).map(p => p.name),
        ...OTHER_SERVICES.map(s => s.name)
    ];

    sel.innerHTML = allProducts.map(name => `<option value="${name}">${name}</option>`).join('');

    const params = new URLSearchParams(window.location.search);
    const requested = params.get('product');
    if (requested && allProducts.includes(requested)) {
        sel.value = requested;
    }
    renderOrderDynamicFields();
}

function renderOrderDynamicFields() {
    const product = document.getElementById('po-product').value;
    const title = document.getElementById('po-dynamic-title');
    const container = document.getElementById('po-dynamic-fields');
    if (title) title.textContent = `${product} details`;
    if (!container) return;

    if (product === 'Wedding Videography & Photography') {
        container.innerHTML = `
            <div>
                <label class="block text-xs font-bold text-slate-600 mb-1">Package</label>
                <select id="df-pkg" class="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm bg-white">
                    ${WEDDING_PACKAGES.map(p => `<option value="${p.title}">${p.title}</option>`).join('')}
                </select>
            </div>
            <div>
                <label class="block text-xs font-bold text-slate-600 mb-1">Event Date</label>
                <input type="date" id="df-date" class="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm">
            </div>
            <label class="sm:col-span-2 flex items-center gap-2 text-xs font-bold text-brandRed">
                <input type="checkbox" id="df-qr" checked class="accent-brandRed">
                <span>Include Real-Time Wedding Photo QR Standee Bundle Offer</span>
            </label>
        `;
        return;
    }

    if (product === 'T-shirt print') {
        container.innerHTML = `
            <div>
                <label class="block text-xs font-bold text-slate-600 mb-1">Quantity *</label>
                <input type="number" id="df-qty" min="1" value="1" required class="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm">
            </div>
            <div>
                <label class="block text-xs font-bold text-slate-600 mb-1">T-shirt type</label>
                <select id="df-type" class="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm bg-white">
                    <option value="Round neck">Round neck</option>
                    <option value="Polo">Polo</option>
                    <option value="Full sleeve">Full sleeve</option>
                    <option value="Jersey">Jersey</option>
                </select>
            </div>
            <div>
                <label class="block text-xs font-bold text-slate-600 mb-1">Sizes needed</label>
                <input type="text" id="df-sizes" placeholder="e.g. 5 M, 10 L, 5 XL" class="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm">
            </div>
            <div>
                <label class="block text-xs font-bold text-slate-600 mb-1">T-shirt colour</label>
                <input type="text" id="df-color" placeholder="e.g. White, Black, Red" class="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm">
            </div>
            <div class="sm:col-span-2">
                <label class="block text-xs font-bold text-slate-600 mb-1">Print position</label>
                <select id="df-pos" class="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm bg-white">
                    <option value="Front">Front</option>
                    <option value="Back">Back</option>
                    <option value="Front & Back">Front &amp; Back</option>
                </select>
            </div>
        `;
        return;
    }

    if (['Flex print', 'Vinyl print', 'One-way vision print'].includes(product)) {
        container.innerHTML = `
            <div>
                <label class="block text-xs font-bold text-slate-600 mb-1">Width *</label>
                <input type="number" step="0.1" id="df-width" required placeholder="e.g. 10" class="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm">
            </div>
            <div>
                <label class="block text-xs font-bold text-slate-600 mb-1">Height *</label>
                <input type="number" step="0.1" id="df-height" required placeholder="e.g. 4" class="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm">
            </div>
            <div>
                <label class="block text-xs font-bold text-slate-600 mb-1">Unit</label>
                <select id="df-unit" class="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm bg-white">
                    <option value="ft">Feet (ft)</option>
                    <option value="inch">Inches (in)</option>
                </select>
            </div>
            <div>
                <label class="block text-xs font-bold text-slate-600 mb-1">Quantity *</label>
                <input type="number" id="df-qty" min="1" value="1" required class="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm">
            </div>
            <div class="sm:col-span-2">
                <label class="block text-xs font-bold text-slate-600 mb-1">Finishing</label>
                <select id="df-finish" class="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm bg-white">
                    <option value="Eyelets / Grommets">Eyelets / Grommets</option>
                    <option value="Pasting / Frame">Pasting / Frame</option>
                    <option value="Simple Cut">Simple Cut</option>
                </select>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div>
            <label class="block text-xs font-bold text-slate-600 mb-1">Quantity *</label>
            <input type="number" id="df-qty" min="1" value="1" required class="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm">
        </div>
        <div>
            <label class="block text-xs font-bold text-slate-600 mb-1">Size / Specs</label>
            <input type="text" id="df-specs" placeholder="e.g. A4, Standard, Color, GSM" class="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm">
        </div>
        <div class="sm:col-span-2">
            <label class="block text-xs font-bold text-slate-600 mb-1">Extra notes / Design details</label>
            <textarea id="df-notes" rows="2" placeholder="Any text, logo, or special instructions..." class="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"></textarea>
        </div>
    `;
}

function submitPlaceOrder(e) {
    e.preventDefault();
    const product = document.getElementById('po-product').value;
    const name = document.getElementById('po-name').value.trim();
    const phone = document.getElementById('po-phone').value.trim();
    const address = document.getElementById('po-address').value.trim();

    let details = '';
    if (product === 'Wedding Videography & Photography') {
        details = `*Package:* ${document.getElementById('df-pkg').value}\n` +
                  `*Event Date:* ${document.getElementById('df-date').value || 'TBD'}\n` +
                  `*QR Standee Offer:* ${document.getElementById('df-qr').checked ? 'Yes' : 'No'}`;
    } else if (product === 'T-shirt print') {
        details = `*Quantity:* ${document.getElementById('df-qty').value}\n` +
                  `*Type:* ${document.getElementById('df-type').value}\n` +
                  `*Sizes:* ${document.getElementById('df-sizes').value || 'Not specified'}\n` +
                  `*Colour:* ${document.getElementById('df-color').value || 'Not specified'}\n` +
                  `*Print position:* ${document.getElementById('df-pos').value}`;
    } else if (['Flex print', 'Vinyl print', 'One-way vision print'].includes(product)) {
        details = `*Dimensions:* ${document.getElementById('df-width').value} x ${document.getElementById('df-height').value} ${document.getElementById('df-unit').value}\n` +
                  `*Quantity:* ${document.getElementById('df-qty').value}\n` +
                  `*Finishing:* ${document.getElementById('df-finish').value}`;
    } else {
        details = `*Quantity:* ${document.getElementById('df-qty').value}\n` +
                  `*Size/Specs:* ${document.getElementById('df-specs').value || 'Standard'}\n` +
                  `*Notes:* ${document.getElementById('df-notes').value || 'None'}`;
    }

    const msg = `*NEW ORDER - ASIAN PRINTING PRESS*\n` +
                `--------------------------------\n` +
                `*Product:* ${product}\n${details}\n` +
                `--------------------------------\n` +
                `*Full Name:* ${name}\n` +
                `*Phone / WhatsApp:* ${phone}\n` +
                `*Full Address:* ${address}\n` +
                `*Delivery:* Worldwide Delivery Available`;

    openWhatsApp(msg);
    showToast('Opening WhatsApp with your order...');
}

document.addEventListener('DOMContentLoaded', populateOrderProducts);