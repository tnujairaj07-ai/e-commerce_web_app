import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Address from '../models/Address.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import Wishlist from '../models/Wishlist.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';

dotenv.config();

const formatCategoryName = (slug) =>
  slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

const getVariantsForCategory = (slug) => {
  if (slug.includes('shirts') || slug.includes('dresses') || slug.includes('tops')) {
    return [
      { name: 'Size', options: ['S', 'M', 'L', 'XL'] },
      { name: 'Color', options: ['Classic Black', 'Navy Blue', 'Off White'] },
    ];
  }
  if (slug.includes('shoes')) {
    return [
      { name: 'Size', options: ['UK 7', 'UK 8', 'UK 9', 'UK 10'] },
      { name: 'Color', options: ['Black', 'Tan', 'White'] },
    ];
  }
  if (slug === 'smartphones' || slug === 'tablets') {
    return [
      { name: 'Storage', options: ['128GB', '256GB'] },
      { name: 'Color', options: ['Midnight', 'Silver'] },
    ];
  }
  if (slug === 'laptops') {
    return [{ name: 'Configuration', options: ['16GB / 512GB SSD', '32GB / 1TB SSD'] }];
  }
  if (slug.includes('watches') || slug.includes('bags') || slug.includes('jewellery')) {
    return [{ name: 'Finish', options: ['Standard', 'Limited Edition'] }];
  }
  return [];
};

const seedDatabase = async () => {
  try {
    await connectDB();

    // 1. Clear all collections cleanly
    await Promise.all([
      User.deleteMany(),
      Address.deleteMany(),
      Category.deleteMany(),
      Product.deleteMany(),
      Cart.deleteMany(),
      Wishlist.deleteMany(),
      Order.deleteMany(),
      Review.deleteMany(),
    ]);

    // 2. Create demo Admin & Customer users
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('Admin@123', salt);
    const customerPassword = await bcrypt.hash('Customer@123', salt);

    const [adminUser, customerUser, secondCustomer] = await User.insertMany([
      {
        name: 'Store Admin',
        email: 'admin@shop.com',
        passwordHash: adminPassword,
        role: 'admin',
        phone: '9876543210',
      },
      {
        name: 'Demo Customer',
        email: 'customer@shop.com',
        passwordHash: customerPassword,
        role: 'customer',
        phone: '9123456780',
      },
      {
        name: 'Alex Morgan',
        email: 'alex@shop.com',
        passwordHash: customerPassword,
        role: 'customer',
        phone: '9988776655',
      },
    ]);

    // 3. Seed saved delivery addresses for Demo Customer
    const [defaultAddress] = await Address.insertMany([
      {
        userId: customerUser._id,
        fullName: 'Demo Customer',
        phone: '9123456780',
        street: '42 MG Road, Sector 14',
        city: 'Gurugram',
        state: 'Haryana',
        postalCode: '122001',
        country: 'India',
        isDefault: true,
      },
      {
        userId: customerUser._id,
        fullName: 'Demo Customer (Office)',
        phone: '9123456780',
        street: 'Tower B, Cyber Hub, DLF Phase 2',
        city: 'Gurugram',
        state: 'Haryana',
        postalCode: '122002',
        country: 'India',
        isDefault: false,
      },
    ]);

    // 4. Fetch full catalog from DummyJSON
    console.log('Fetching products from DummyJSON...');
    const response = await fetch('https://dummyjson.com/products?limit=0');
    if (!response.ok) {
      throw new Error(`DummyJSON API failed with status ${response.status}`);
    }
    const data = await response.json();

    // 5. Extract unique categories with thumbnail preview & description
    const categoryPreviewMap = new Map();
    for (const item of data.products) {
      if (!categoryPreviewMap.has(item.category)) {
        categoryPreviewMap.set(item.category, item.thumbnail || '');
      }
    }

    const categoryDocs = await Category.insertMany(
      Array.from(categoryPreviewMap.entries()).map(([slug, image]) => {
        const name = formatCategoryName(slug);
        return {
          name,
          slug,
          description: `Explore curated ${name.toLowerCase()} products.`,
          image,
        };
      })
    );

    const categoryMap = {};
    for (const cat of categoryDocs) {
      categoryMap[cat.slug] = cat._id;
    }

    // 6. Map DummyJSON products into MongoDB Product documents
    const formattedProducts = data.products.map((item, index) => ({
      title: item.title,
      description: item.description,
      price: item.price,
      discountPercentage: item.discountPercentage || 0,
      brand: item.brand || 'Generic',
      sku: item.sku ? `${item.sku}-${index + 1}` : `SKU-${item.id}-${index + 1}`,
      categoryId: categoryMap[item.category],
      stock: item.stock ?? 10,
      thumbnail: item.thumbnail,
      images: item.images?.length ? item.images : [item.thumbnail],
      variants: getVariantsForCategory(item.category),
      rating: item.rating || 0,
      reviewCount: Array.isArray(item.reviews) ? item.reviews.length : 0,
      tags: Array.isArray(item.tags) ? item.tags : [],
      warrantyInformation: item.warrantyInformation || 'Standard 1-year warranty',
      shippingInformation: item.shippingInformation || 'Ships in 2-4 business days',
      returnPolicy: item.returnPolicy || '30 days return policy',
      minimumOrderQuantity: item.minimumOrderQuantity || 1,
      status: 'active',
    }));

    const insertedProducts = await Product.insertMany(formattedProducts);

    // 7. Seed sample user reviews on the first 8 products
    const reviewComments = [
      'Great build quality and fast delivery. Worth the price!',
      'Matches the description accurately. Very happy with this purchase.',
      'Good value for money, packaging was neat and secure.',
    ];
    const sampleReviews = [];
    for (let i = 0; i < Math.min(8, insertedProducts.length); i++) {
      const product = insertedProducts[i];
      sampleReviews.push(
        {
          userId: customerUser._id,
          productId: product._id,
          rating: 5,
          comment: reviewComments[i % reviewComments.length],
        },
        {
          userId: secondCustomer._id,
          productId: product._id,
          rating: 4,
          comment: 'Solid product overall, would recommend.',
        }
      );
    }
    await Review.insertMany(sampleReviews);

    // 8. Seed initial Wishlist & Cart for Demo Customer
    if (insertedProducts.length >= 4) {
      await Wishlist.create({
        userId: customerUser._id,
        productIds: [insertedProducts[2]._id, insertedProducts[3]._id],
      });

      await Cart.create({
        userId: customerUser._id,
        items: [
          {
            productId: insertedProducts[0]._id,
            selectedVariant: insertedProducts[0].variants?.[0]?.options?.[0] || '',
            quantity: 1,
          },
        ],
      });

      // 9. Seed 2 sample Orders so Order History & Admin Dashboard have demo data
      const p1 = insertedProducts[0];
      const p2 = insertedProducts[1];
      const addrSnap = {
        fullName: defaultAddress.fullName,
        phone: defaultAddress.phone,
        street: defaultAddress.street,
        city: defaultAddress.city,
        state: defaultAddress.state,
        postalCode: defaultAddress.postalCode,
        country: defaultAddress.country,
      };

      const order1Subtotal = Number((p1.price * 2).toFixed(2));
      const order1Tax = Number((order1Subtotal * 0.08).toFixed(2));
      const order2Subtotal = Number(p2.price.toFixed(2));
      const order2Tax = Number((order2Subtotal * 0.08).toFixed(2));

      await Order.insertMany([
        {
          orderNumber: 'ORD-20261201-1001',
          userId: customerUser._id,
          addressSnapshot: addrSnap,
          itemsSnapshot: [
            {
              productId: p1._id,
              title: p1.title,
              thumbnail: p1.thumbnail,
              price: p1.price,
              discountPercentage: p1.discountPercentage,
              quantity: 2,
              selectedVariant: p1.variants?.[0]?.options?.[0] || '',
            },
          ],
          totals: {
            subtotal: order1Subtotal,
            shipping: 0,
            tax: order1Tax,
            grandTotal: Number((order1Subtotal + order1Tax).toFixed(2)),
          },
          paymentMethod: 'MOCK_CARD',
          paymentStatus: 'Paid',
          transactionId: 'MOCK-TXN-884210',
          orderStatus: 'Delivered',
          statusHistory: [
            { status: 'Placed', note: 'Order placed by customer' },
            { status: 'Confirmed', note: 'Mock payment verified' },
            { status: 'Shipped', note: 'Dispatched via express courier' },
            { status: 'Delivered', note: 'Delivered to customer address' },
          ],
        },
        {
          orderNumber: 'ORD-20261204-1002',
          userId: customerUser._id,
          addressSnapshot: addrSnap,
          itemsSnapshot: [
            {
              productId: p2._id,
              title: p2.title,
              thumbnail: p2.thumbnail,
              price: p2.price,
              discountPercentage: p2.discountPercentage,
              quantity: 1,
              selectedVariant: p2.variants?.[0]?.options?.[0] || '',
            },
          ],
          totals: {
            subtotal: order2Subtotal,
            shipping: 5,
            tax: order2Tax,
            grandTotal: Number((order2Subtotal + 5 + order2Tax).toFixed(2)),
          },
          paymentMethod: 'MOCK_UPI',
          paymentStatus: 'Paid',
          transactionId: 'MOCK-TXN-991452',
          orderStatus: 'Placed',
          statusHistory: [{ status: 'Placed', note: 'Order placed and awaiting admin confirmation' }],
        },
      ]);
    }

    console.log('Database seeded successfully:');
    console.log('- Users: 3 (admin@shop.com / Admin@123, customer@shop.com / Customer@123, alex@shop.com / Customer@123)');
    console.log(`- Categories: ${categoryDocs.length}`);
    console.log(`- Products: ${insertedProducts.length}`);
    console.log(`- Reviews: ${sampleReviews.length}`);
    console.log('- Sample Orders: 2, Sample Cart: 1, Sample Wishlist: 1');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedDatabase();
