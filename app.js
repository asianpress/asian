/* =========================================================
   HOME PAGE RENDERING — Services & Wedding Studio
   ========================================================= */
function renderHomeServices() {
    const weddingGrid = document.getElementById('wedding-packages-grid');
    if (weddingGrid) {
        weddingGrid.innerHTML = WEDDING_PACKAGES.map(p => `
            <div class="bg-white/10 border border-white/15 hover:border-brandYellow rounded-2xl p-5 flex flex-col justify-between gap-4 transition">
                <div>
                    <div class="text-3xl mb-2">${p.icon}</div>
                    <h3 class="text-base font-bold text-brandYellow">${p.title}</h3>
                    <p class="text-xs text-slate-200 mt-1 leading-relaxed">${p.desc}</p>
                </div>
                <a href="order.html?product=${encodeURIComponent('Wedding Videography & Photography')}"
                   class="w-full text-center bg-brandRed hover:bg-red-700 text-white text-xs font-bold py-2 px-3 rounded-lg transition">
                    Book Package
                </a>
            </div>
        `).join('');
    }

    const custGrid = document.getElementById('customizable-services-grid');
    if (custGrid) {
        custGrid.innerHTML = Object.entries(CUSTOMIZABLE_PRODUCTS).map(([key, p]) => `
            <div class="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 hover:shadow-md transition flex flex-col justify-between gap-4">
                <div>
                    <div class="w-11 h-11 rounded-xl ${p.bg} flex items-center justify-center text-2xl mb-3">${p.icon}</div>
                    <h3 class="text-base font-bold">${p.name}</h3>
                    <p class="text-xs text-slate-500">${p.ne} • Rs. ${p.price}</p>
                </div>
                <div class="flex gap-2">
                    <a href="customizer.html?product=${key}"
                       class="flex-1 text-center bg-brandRed hover:bg-red-700 text-white text-xs font-bold py-2 px-3 rounded-lg transition">
                        Customize 3D
                    </a>
                    <button type="button" onclick="openWhatsApp('Namaste! I want to ask about ${p.name} (${p.ne}).')"
                            class="bg-slate-100 hover:bg-slate-200 text-brandNavy text-xs font-bold py-2 px-3 rounded-lg transition">
                        Ask
                    </button>
                </div>
            </div>
        `).join('');
    }

    const otherList = document.getElementById('other-products-list');
    if (otherList) {
        otherList.innerHTML = OTHER_SERVICES.map(s => `
            <div class="bg-white rounded-xl p-4 shadow-sm border border-slate-200 flex items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                    <span class="text-2xl shrink-0">${s.icon}</span>
                    <div class="min-w-0">
                        <h3 class="font-bold text-sm truncate">${s.name}</h3>
                        <p class="text-xs text-slate-500 truncate">${s.ne}</p>
                    </div>
                </div>
                <div class="flex gap-1.5 shrink-0">
                    <a href="order.html?product=${encodeURIComponent(s.name)}"
                       class="bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg">
                        Order
                    </a>
                    <button type="button" onclick="openWhatsApp('Namaste! What is the rate for ${s.name} (${s.ne})?')"
                            class="bg-slate-100 hover:bg-slate-200 text-brandNavy text-xs font-bold px-3 py-1.5 rounded-lg">
                        Ask
                    </button>
                </div>
            </div>
        `).join('');
    }
}

document.addEventListener('DOMContentLoaded', renderHomeServices);