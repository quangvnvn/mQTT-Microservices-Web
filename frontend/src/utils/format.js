const vnd = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });
export const formatPrice = (n) => vnd.format(Number(n) || 0);

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export const CATEGORIES = ['Boards', 'Sensors', 'Wireless', 'Actuators', 'Displays', 'Accessories'];

const EMOJI = { Boards: '🖥️', Sensors: '🌡️', Wireless: '📡', Actuators: '⚙️', Displays: '📺', Accessories: '🔌' };
export const categoryOf = (p) => p?.category?.name ?? p?.category ?? '';
export const emojiOf = (p) => EMOJI[categoryOf(p)] ?? '📦';

export const stars = (r) => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));

// Tutorial topics (tutorial.category) shown as filters on /tutorials and suggested in the admin form
export const TUTORIAL_TOPICS = ['ESP32', 'Arduino', 'Cảm biến', 'Điều khiển', 'Không dây', 'Hiển thị', 'STM32 & Pico'];
