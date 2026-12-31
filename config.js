/* =========================================================
   GLOBAL CONFIG & DATA — Edit prices, services & contacts here
   ========================================================= */
const WHATSAPP_NUMBER = '9779705111005';

const CUSTOMIZABLE_PRODUCTS = {
    mug:     { name: 'Mug print',     ne: 'मग प्रिन्ट',     icon: '☕', price: 350, bg: 'bg-amber-50' },
    tshirt:  { name: 'T-shirt print', ne: 'टी-शर्ट प्रिन्ट', icon: '👕', price: 550, bg: 'bg-red-50' },
    cushion: { name: 'Cushion print', ne: 'कुशन प्रिन्ट',   icon: '🛋️', price: 600, bg: 'bg-purple-50' },
    keyring: { name: 'Keyring',       ne: 'की-रिङ',        icon: '🔑', price: 150, bg: 'bg-yellow-50' },
    frame:   { name: 'Photo frame',   ne: 'फोटो फ्रेम',     icon: '🖼️', price: 450, bg: 'bg-emerald-50' },
    bottle:  { name: 'Bottle print',  ne: 'बोतल प्रिन्ट',   icon: '🥤', price: 450, bg: 'bg-cyan-50' },
    cap:     { name: 'Cap print',     ne: 'टोपी प्रिन्ट',   icon: '🧢', price: 300, bg: 'bg-blue-50' }
};

const OTHER_SERVICES = [
    { name: 'Flex print',           ne: 'फ्लेक्स प्रिन्ट',     icon: '🪧' },
    { name: 'Vinyl print',          ne: 'विनायल प्रिन्ट',     icon: '🏷️' },
    { name: 'One-way vision print', ne: 'वन-वे विजन प्रिन्ट', icon: '🪟' },
    { name: 'Wedding cards',        ne: 'शादी कार्ड',         icon: '💌' },
    { name: 'Trophy and logo print',ne: 'ट्रोफी / लोगो प्रिन्ट', icon: '🏆' },
    { name: 'Photo print',          ne: 'फोटो प्रिन्ट',       icon: '🏞️' },
    { name: 'ID cards',             ne: 'आई.डी. कार्ड',       icon: '💳' },
    { name: 'Bill books',           ne: 'बिल-बुक प्रिन्ट',     icon: '🧾' },
    { name: 'Handbills',            ne: 'हैण्डबिल प्रिन्ट',    icon: '📄' },
    { name: 'Letter pad',           ne: 'लेटर प्याड प्रिन्ट',  icon: '📝' },
    { name: 'Stickers',             ne: 'स्टीकर प्रिन्ट',     icon: '🔖' },
    { name: 'Calendars',            ne: 'क्यालेन्डर',         icon: '📅' }
];

const WEDDING_PACKAGES = [
    { icon: '🎬', title: 'Cinematic Wedding Film', desc: '4K highlight reel, color grading & licensed music for a movie-like wedding story.' },
    { icon: '📹', title: 'Traditional Full-Event Coverage', desc: 'Complete rituals and multi-hour coverage with crisp audio.' },
    { icon: '🚁', title: 'Drone / Aerial 4K', desc: 'Grand venue and baraat aerial shots captured in crisp 4K ultra-HD.' },
    { icon: '💑', title: 'Pre-Wedding & Couple Shoot', desc: 'Outdoor storytelling and golden-hour portraits tailored to your style.' },
    { icon: '📸', title: 'Candid & Bridal Portraits', desc: 'Natural emotions, editorial framing & magazine-grade retouching.' },
    { icon: '⚡', title: 'Same-Day Edit / Reels', desc: 'Ready during reception to screen live and share on Instagram & TikTok.' },
    { icon: '🔄', title: '360° Video Booth / Instant Photo Print', desc: 'Slow-motion 360° guest spins plus instant keepsake venue prints.' }
];

const INSTITUTE_COURSES = [
    { name: 'Basic Computer Course',         icon: '💻' },
    { name: 'Advance Computer Course',       icon: '🖥️' },
    { name: 'Computer Operator Course',      icon: '⌨️' },
    { name: 'Accounting Package',            icon: '🧮' },
    { name: 'Digital Marketing',             icon: '📣' },
    { name: 'Web Designing and Developing',  icon: '🌐' },
    { name: 'Hardware and Networking',       icon: '🔌' },
    { name: 'Graphic Designing',             icon: '🎨' }
];

/* ---------- GLOBAL WHATSAPP & TOAST HELPERS ---------- */
function openWhatsApp(message) {
    const url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message || 'Namaste Asian Printing Press!');
    window.open(url, '_blank', 'noopener,noreferrer');
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => toast.classList.add('hidden'), 3200);
}