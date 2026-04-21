const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
dotenv.config();

const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');
const Cart = require('./models/Cart');

mongoose.connect(process.env.MONGO_URI);

const users = [
  { name: 'Admin User', email: 'admin@shop.com', password: bcrypt.hashSync('admin123', 10), isAdmin: true },
  { name: 'John Doe', email: 'john@example.com', password: bcrypt.hashSync('john123', 10) },
  { name: 'Jane Smith', email: 'jane@example.com', password: bcrypt.hashSync('jane123', 10) },
];

const products = [
  {
    name: 'Apple AirPods Pro (2nd Gen)',
    description: 'Active Noise Cancellation, Adaptive Transparency, Personalized Spatial Audio with dynamic head tracking, MagSafe Charging Case.',
    price: 249.99, originalPrice: 299.99,
    image: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=600',
    category: 'Electronics', brand: 'Apple', stock: 45, featured: true, rating: 4.8, numReviews: 124,
    tags: ['wireless', 'audio', 'apple'],
  },
  {
    name: 'Sony WH-1000XM5 Headphones',
    description: 'Industry-leading noise canceling with two processors and eight microphones. 30-hour battery life.',
    price: 349.99, originalPrice: 399.99,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
    category: 'Electronics', brand: 'Sony', stock: 30, featured: true, rating: 4.9, numReviews: 89,
    tags: ['headphones', 'wireless', 'noise-canceling'],
  },
  {
    name: 'Samsung 65" QLED 4K Smart TV',
    description: 'Quantum Dot technology. 4K AI Upscaling. Object Tracking Sound. Built-in Alexa and Google Assistant.',
    price: 1199.99, originalPrice: 1499.99,
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829e1?w=600',
    category: 'Electronics', brand: 'Samsung', stock: 12, featured: true, rating: 4.7, numReviews: 56,
    tags: ['tv', '4k', 'smart-tv'],
  },
  {
    name: 'MacBook Air M2',
    description: '13.6-inch Liquid Retina display. Apple M2 chip. 18-hour battery life. MagSafe charging.',
    price: 1099.99, originalPrice: 1199.99,
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600',
    category: 'Computers', brand: 'Apple', stock: 20, featured: true, rating: 4.9, numReviews: 203,
    tags: ['laptop', 'apple', 'macbook'],
  },
  {
    name: 'Nike Air Max 270',
    description: 'Inspired by two icons of Air: the Air Max 180 and Air Max 93. Features the largest heel Air unit yet for cushioning.',
    price: 129.99, originalPrice: 150.00,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
    category: 'Footwear', brand: 'Nike', stock: 80, featured: true, rating: 4.6, numReviews: 312,
    tags: ['shoes', 'sneakers', 'nike'],
  },
  {
    name: 'Levi\'s 501 Original Jeans',
    description: 'The original blue jean since 1873. Straight fit with button fly. Made from heavyweight denim.',
    price: 69.99, originalPrice: 89.99,
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600',
    category: 'Clothing', brand: "Levi's", stock: 150, featured: false, rating: 4.5, numReviews: 445,
    tags: ['jeans', 'denim', 'classic'],
  },
  {
    name: 'Instant Pot Duo 7-in-1',
    description: 'Pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker & warmer. 6-quart capacity.',
    price: 89.99, originalPrice: 119.99,
    image: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=600',
    category: 'Kitchen', brand: 'Instant Pot', stock: 60, featured: false, rating: 4.8, numReviews: 891,
    tags: ['cooking', 'kitchen', 'appliance'],
  },
  {
    name: 'Kindle Paperwhite (11th Gen)',
    description: '6.8" display with adjustable warm light. Waterproof. Up to 10 weeks battery. 8GB storage.',
    price: 139.99, originalPrice: 159.99,
    image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600',
    category: 'Electronics', brand: 'Amazon', stock: 75, featured: false, rating: 4.7, numReviews: 567,
    tags: ['ebook', 'reading', 'kindle'],
  },
  {
    name: 'Adidas Ultraboost 22',
    description: 'Responsive BOOST midsole. Primeknit+ upper adapts to your foot shape. Continental rubber outsole.',
    price: 189.99, originalPrice: 220.00,
    image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600',
    category: 'Footwear', brand: 'Adidas', stock: 55, featured: false, rating: 4.6, numReviews: 234,
    tags: ['running', 'shoes', 'adidas'],
  },
  {
    name: 'Dyson V15 Detect Vacuum',
    description: 'Laser reveals microscopic dust. Advanced whole-machine HEPA filtration. Up to 60 minutes run time.',
    price: 749.99, originalPrice: 849.99,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',
    category: 'Home', brand: 'Dyson', stock: 18, featured: true, rating: 4.8, numReviews: 145,
    tags: ['vacuum', 'cleaning', 'dyson'],
  },
  {
    name: 'Canon EOS R6 Mark II',
    description: '24.2 MP full-frame CMOS sensor. Up to 40 fps electronic shutter. In-body 5-axis IS. 4K 60p video.',
    price: 2499.99, originalPrice: 2699.99,
    image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600',
    category: 'Electronics', brand: 'Canon', stock: 8, featured: true, rating: 4.9, numReviews: 67,
    tags: ['camera', 'photography', 'mirrorless'],
  },
  {
    name: 'The North Face Fleece Jacket',
    description: 'Polartec® 200 series fleece. Full-zip silhouette with two hand pockets. Relaxed fit.',
    price: 99.99, originalPrice: 130.00,
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600',
    category: 'Clothing', brand: 'The North Face', stock: 40, featured: false, rating: 4.7, numReviews: 189,
    tags: ['jacket', 'fleece', 'outdoor'],
  },
];

const seedDB = async () => {
  try {
    await Order.deleteMany();
    await Cart.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    const createdUsers = await User.insertMany(users);
    console.log(`${createdUsers.length} users seeded`);

    const createdProducts = await Product.insertMany(products);
    console.log(`${createdProducts.length} products seeded`);

    console.log('\n✅ Database seeded successfully!');
    console.log('Admin: admin@shop.com / admin123');
    console.log('User:  john@example.com / john123');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedDB();
