/*
 * js/data.js — данные каталога товаров и промокодов чайной лавки «Листок».
 * Единая структура каждого товара:
 * id, title, category, categoryLabel, price (число), oldPrice (число | null),
 * unit, isAvailable (boolean), isPopular (boolean), badge, badgeType, rating,
 * imageBase, description.
 */
const products = [
  {
    id: 1,
    title: 'Лунцзин «Колодец дракона»',
    category: 'green',
    categoryLabel: 'Зелёный',
    price: 1050,
    oldPrice: null,
    unit: '50 г',
    isAvailable: true,
    isPopular: true,
    badge: 'Новинка',
    badgeType: 'new',
    rating: 4.9,
    imageBase: 'tea-green',
    description: 'Вкус свежих орехов и молодого гороха, долгое сладкое послевкусие.'
  },
  {
    id: 2,
    title: 'Би Ло Чунь «Изумрудные спирали»',
    category: 'green',
    categoryLabel: 'Зелёный',
    price: 920,
    oldPrice: null,
    unit: '50 г',
    isAvailable: true,
    isPopular: false,
    badge: null,
    badgeType: null,
    rating: 4.7,
    imageBase: 'tea-green',
    description: 'Скрученные листочки, фруктово-цветочный аромат, лёгкий и освежающий вкус.'
  },
  {
    id: 3,
    title: 'Хуан Шань Мао Фэн',
    category: 'green',
    categoryLabel: 'Зелёный',
    price: 690,
    oldPrice: null,
    unit: '50 г',
    isAvailable: true,
    isPopular: false,
    badge: null,
    badgeType: null,
    rating: 4.6,
    imageBase: 'tea-green',
    description: 'Горный чай с ворсистыми почками и тонким ароматом орхидеи.'
  },
  {
    id: 4,
    title: 'Те Гуань Инь «Железная богиня»',
    category: 'oolong',
    categoryLabel: 'Улун',
    price: 890,
    oldPrice: null,
    unit: '50 г',
    isAvailable: true,
    isPopular: true,
    badge: 'Хит',
    badgeType: 'hit',
    rating: 4.9,
    imageBase: 'tea-oolong',
    description: 'Светлый улун с цветочным ароматом сирени и сливочным послевкусием.'
  },
  {
    id: 5,
    title: 'Да Хун Пао «Большой красный халат»',
    category: 'oolong',
    categoryLabel: 'Улун',
    price: 1120,
    oldPrice: null,
    unit: '50 г',
    isAvailable: true,
    isPopular: false,
    badge: null,
    badgeType: null,
    rating: 4.8,
    imageBase: 'tea-oolong',
    description: 'Утёсный тёмный улун с нотами пряностей, жареного ореха и карамели.'
  },
  {
    id: 6,
    title: 'Молочный улун Най Сян',
    category: 'oolong',
    categoryLabel: 'Улун',
    price: 680,
    oldPrice: null,
    unit: '50 г',
    isAvailable: true,
    isPopular: false,
    badge: null,
    badgeType: null,
    rating: 4.7,
    imageBase: 'tea-oolong',
    description: 'Мягкий светлый улун с нежным сливочным ароматом и медовой сладостью.'
  },
  {
    id: 7,
    title: 'Шу Пуэр «Гунтин 2021»',
    category: 'puer',
    categoryLabel: 'Пуэр',
    price: 960,
    oldPrice: 1200,
    unit: '100 г',
    isAvailable: true,
    isPopular: true,
    badge: '−20%',
    badgeType: 'discount',
    rating: 4.8,
    imageBase: 'tea-puer',
    description: 'Выдержанный дворцовый пуэр с густым древесно-ореховым настоем.'
  },
  {
    id: 8,
    title: 'Шэн Пуэр «Мэнхай 2022»',
    category: 'puer',
    categoryLabel: 'Пуэр',
    price: 1350,
    oldPrice: null,
    unit: '100 г',
    isAvailable: true,
    isPopular: false,
    badge: null,
    badgeType: null,
    rating: 4.7,
    imageBase: 'tea-puer',
    description: 'Светлый прессованный пуэр с нотами кураги, луговых трав и мёда.'
  },
  {
    id: 9,
    title: 'Дянь Хун «Золотые иглы»',
    category: 'red',
    categoryLabel: 'Красный',
    price: 780,
    oldPrice: null,
    unit: '50 г',
    isAvailable: true,
    isPopular: true,
    badge: 'Хит',
    badgeType: 'hit',
    rating: 4.9,
    imageBase: 'tea-red',
    description: 'Юньнаньский красный чай из золотистых почек с ароматом мёда и сухофруктов.'
  },
  {
    id: 10,
    title: 'Цзинь Цзюнь Мэй «Золотые брови»',
    category: 'red',
    categoryLabel: 'Красный',
    price: 1490,
    oldPrice: null,
    unit: '50 г',
    isAvailable: false,
    isPopular: false,
    badge: 'Нет в наличии',
    badgeType: 'sold-out',
    rating: 5.0,
    imageBase: 'tea-red',
    description: 'Редкий фуцзяньский красный чай из нежных почек, цветочный и бархатный.'
  },
  {
    id: 11,
    title: 'Бай Му Дань «Белый пион»',
    category: 'white',
    categoryLabel: 'Белый',
    price: 740,
    oldPrice: null,
    unit: '50 г',
    isAvailable: true,
    isPopular: false,
    badge: null,
    badgeType: null,
    rating: 4.8,
    imageBase: 'tea-white',
    description: 'Нежный белый чай с медово-яблочным ароматом и прозрачным настоем.'
  },
  {
    id: 12,
    title: 'Бай Хао Инь Чжэнь «Серебряные иглы»',
    category: 'white',
    categoryLabel: 'Белый',
    price: 1620,
    oldPrice: 1850,
    unit: '50 г',
    isAvailable: true,
    isPopular: false,
    badge: '−12%',
    badgeType: 'discount',
    rating: 4.9,
    imageBase: 'tea-white',
    description: 'Элитный белый чай только из почек весеннего сбора, тонкий сладкий вкус.'
  }
];

const PROMO_CODES = {
  TEA10: { percent: 10, label: 'Скидка 10% по промокоду TEA10' },
  LISTOK15: { percent: 15, label: 'Скидка 15% по промокоду LISTOK15' }
};

window.ShopData = {
  products,
  PROMO_CODES,
  formatPrice(value) {
    return `${Number(value).toLocaleString('ru-RU')} ₽`;
  },
  getProductById(id) {
    const numId = Number(id);
    return products.find((item) => item.id === numId) || null;
  }
};
