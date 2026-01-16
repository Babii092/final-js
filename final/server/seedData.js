import dotenv from 'dotenv';
import User from './models/User.js';
import Category from './models/Category.js';
import Product from './models/Product.js';
import connectDB from './config/db.js';

dotenv.config();

const seedUsers = [
  {
    email: 'admin@shop.com',
    password: 'admin123',
    fullName: 'Адміністратор',
    phone: '+380501234567',
    address: 'Київ, вул. Хрещатик, 1',
    role: 'admin'
  },
  {
    email: 'customer@shop.com',
    password: 'customer123',
    fullName: 'Іван Петренко',
    phone: '+380507654321',
    address: 'Львів, вул. Свободи, 10',
    role: 'customer'
  }
];

const seedCategories = [
  { name: 'Інструменти', description: 'Ручний та електроінструмент' },
  { name: 'Фарби та лаки', description: 'Фарби, ґрунтовки, лаки, емалі' },
  { name: 'Сантехніка', description: 'Змішувачі, труби, фітинги, сифони' },
  { name: 'Електрика', description: 'Кабелі, розетки, автомати, освітлення' },
  { name: 'Оздоблювальні матеріали', description: 'Шпаклівка, гіпсокартон, суміші' }
];


const seedProductsRaw = [
 
  {
    name: "Перфоратор 800W",
    description: "Перфоратор для бетону/цегли, 3 режими, кейс у комплекті.",
    price: 3499,
    discount: 10,
    stock: 12,
    image: "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8",
    categoryName: "Інструменти",
  },
  {
    name: "Шуруповерт акумуляторний 18V",
    description: "2 акумулятори, швидкозатискний патрон, підсвітка.",
    price: 2699,
    discount: 5,
    stock: 25,
    image: "https://images.unsplash.com/photo-1581147036324-cf2c2a4f89d0",
    categoryName: "Інструменти",
  },
  {
    name: "Набір ключів комбінованих 12 шт",
    description: "Cr-V сталь, розміри 6–19 мм.",
    price: 899,
    discount: 0,
    stock: 40,
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8",
    categoryName: "Інструменти",
  },
  {
    name: "Рулетка 5м",
    description: "Магнітний гачок, фіксатор, ударостійкий корпус.",
    price: 199,
    discount: 0,
    stock: 120,
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df",
    categoryName: "Інструменти",
  },

  
  {
    name: "Фарба інтер’єрна біла 10л",
    description: "Матова, висока покривність, для стін і стелі.",
    price: 1299,
    discount: 15,
    stock: 18,
    image: "https://images.unsplash.com/photo-1523413651479-597eb2da0ad6",
    categoryName: "Фарби та лаки",
  },
  {
    name: "Ґрунтовка глибокопроникна 5л",
    description: "Зміцнює основу, зменшує поглинання, під фарбу/шпаклівку.",
    price: 399,
    discount: 0,
    stock: 30,
    image: "https://images.unsplash.com/photo-1582582621959-48d27397dc94",
    categoryName: "Фарби та лаки",
  },
  {
    name: "Лак паркетний 2.5л",
    description: "Зносостійкий, напівматовий, для деревини.",
    price: 749,
    discount: 10,
    stock: 9,
    image: "https://images.unsplash.com/photo-1616627451360-4b7a1c0b9e3d",
    categoryName: "Фарби та лаки",
  },
  {
    name: "Емаль універсальна 0.9л",
    description: "Для металу/дерева, стійка до вологи.",
    price: 299,
    discount: 0,
    stock: 0,
    image: "https://images.unsplash.com/photo-1582582621959-48d27397dc94",
    categoryName: "Фарби та лаки",
  },

  
  {
    name: "Змішувач для кухні",
    description: "Високий вилив, керамічний картридж, хром.",
    price: 1199,
    discount: 5,
    stock: 14,
    image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952",
    categoryName: "Сантехніка",
  },
  {
    name: "Сифон для умивальника",
    description: "Пластик, з переливом, простий монтаж.",
    price: 179,
    discount: 0,
    stock: 50,
    image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea",
    categoryName: "Сантехніка",
  },
  {
    name: "Труба PPR 20мм (2м)",
    description: "Для холодної/гарячої води, поліпропілен.",
    price: 89,
    discount: 0,
    stock: 200,
    image: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4",
    categoryName: "Сантехніка",
  },
  {
    name: "Набір фітингів PPR (10 шт)",
    description: "Муфти, кути, трійники — базовий комплект.",
    price: 249,
    discount: 0,
    stock: 60,
    image: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4",
    categoryName: "Сантехніка",
  },


  {
    name: "Кабель ВВГнг 3x2.5 (10м)",
    description: "Для розеткових груп, мідний, негорючий.",
    price: 599,
    discount: 0,
    stock: 35,
    image: "https://images.unsplash.com/photo-1581092334651-ddf26d9a09d1",
    categoryName: "Електрика",
  },
  {
    name: "Розетка подвійна внутрішня",
    description: "16А, біла, монтаж у підрозетник.",
    price: 129,
    discount: 0,
    stock: 80,
    image: "https://images.unsplash.com/photo-1581092334651-ddf26d9a09d1",
    categoryName: "Електрика",
  },
  {
    name: "Автоматичний вимикач 16A",
    description: "Характеристика C, 1P, для захисту ліній.",
    price: 169,
    discount: 0,
    stock: 45,
    image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758",
    categoryName: "Електрика",
  },
  {
    name: "Світильник LED 18W",
    description: "Накладний, 4000K, економний.",
    price: 299,
    discount: 10,
    stock: 22,
    image: "https://images.unsplash.com/photo-1519710164239-da123dc03ef4",
    categoryName: "Електрика",
  },

 
  {
    name: "Шпаклівка фінішна 25кг",
    description: "Для вирівнювання стін, біла, легко шліфується.",
    price: 399,
    discount: 0,
    stock: 28,
    image: "https://images.unsplash.com/photo-1582582621959-48d27397dc94",
    categoryName: "Оздоблювальні матеріали",
  },
  {
    name: "Гіпсокартон 12.5мм (2.5м)",
    description: "Стандартний лист для стін/стелі.",
    price: 289,
    discount: 0,
    stock: 70,
    image: "https://images.unsplash.com/photo-1588854337236-6889d631faa8",
    categoryName: "Оздоблювальні матеріали",
  },
  {
    name: "Клей для плитки 25кг",
    description: "Для керамічної плитки, внутрішні роботи.",
    price: 249,
    discount: 5,
    stock: 33,
    image: "https://images.unsplash.com/photo-1582582621959-48d27397dc94",
    categoryName: "Оздоблювальні матеріали",
  },
  {
    name: "Піна монтажна 750мл",
    description: "Всесезонна, для монтажу/ущільнення.",
    price: 199,
    discount: 0,
    stock: 55,
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df",
    categoryName: "Оздоблювальні матеріали",
  },
];

const seedData = async () => {
  try {
    await connectDB();

    console.log('🗑️  Очищення бази даних...');
    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();

    console.log('👤 Створення користувачів...');
    const users = await User.create(seedUsers);
    console.log(`✅ Створено ${users.length} користувачів`);

    console.log('🗂️  Створення категорій...');
    const categories = await Category.create(seedCategories);
    console.log(`✅ Створено ${categories.length} категорій`);

    const categoryMap = new Map(categories.map(c => [c.name, c._id]));

   
    const seedProducts = seedProductsRaw.map(p => {
      const categoryId = categoryMap.get(p.categoryName);
      if (!categoryId) {
        throw new Error(`Категорія "${p.categoryName}" не знайдена. Перевір seedCategories.`);
      }

      const { categoryName, ...rest } = p;
      return { ...rest, category: categoryId };
    });

    console.log('📦 Створення товарів...');
    const products = await Product.create(seedProducts);
    console.log(`✅ Створено ${products.length} товарів`);

    console.log(`
✅ SEED УСПІШНО ЗАВЕРШЕНО!
Користувачі:
admin@shop.com / admin123 (admin)
customer@shop.com / customer123 (customer)

Категорії: ${categories.length}
Товари: ${products.length}
    `);

    process.exit(0);
  } catch (error) {
    console.error('❌ Помилка seed:', error.message || error);
    process.exit(1);
  }
};

seedData();
