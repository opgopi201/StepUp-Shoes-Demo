const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const connectDB = require('./config/db');

dotenv.config();

connectDB();

const products = [
    {
        name: "Velocity Runner",
        price: 150.00,
        image: "https://sfile.chatglm.cn/images-ppt/998469d18ee5.jpg",
        rating: 4.5,
        reviewCount: 127,
        category: "Men, Running"
    },
    {
        name: "Velish Styxalr",
        price: 190.00,
        image: "https://sfile.chatglm.cn/images-ppt/e51c458b6c1c.jpg",
        rating: 5,
        reviewCount: 89,
        category: "Men, Sneakers"
    },
    {
        name: "Classic Formal",
        price: 220.00,
        image: "https://sfile.chatglm.cn/images-ppt/51ac64c7aa31.jpg",
        rating: 4,
        reviewCount: 64,
        category: "Men, Formal"
    },
    {
        name: "Rugged Boots",
        price: 180.00,
        image: "https://sfile.chatglm.cn/images-ppt/e03cf0b643de.jpg",
        rating: 4.5,
        reviewCount: 156,
        category: "Men, Boots"
    },
    {
        name: "Elegant Heels",
        price: 175.00,
        image: "https://sfile.chatglm.cn/images-ppt/fde1b734e129.jpg",
        rating: 4,
        reviewCount: 112,
        category: "Women, Formal"
    },
    {
        name: "Casual Walkers",
        price: 135.00,
        image: "https://sfile.chatglm.cn/images-ppt/e3c1f0907325.jpg",
        rating: 4,
        reviewCount: 78,
        category: "Men, Casual"
    },
    {
        name: "Executive Dress",
        price: 195.00,
        image: "https://sfile.chatglm.cn/images-ppt/e63d8498e4aa.jpeg",
        rating: 4.5,
        reviewCount: 94,
        category: "Men, Formal"
    },
    {
        name: "Athletic Pro",
        price: 165.00,
        image: "https://sfile.chatglm.cn/images-ppt/967daf90de42.jpg",
        rating: 4,
        reviewCount: 103,
        category: "Women, Running"
    },
    {
        name: "Summer Sandals",
        price: 95.00,
        image: "https://sfile.chatglm.cn/images-ppt/8d10a047eaeb.jpg",
        rating: 4,
        reviewCount: 67,
        category: "Women, Sandals"
    },
    {
        name: "Canvas Classics",
        price: 85.00,
        image: "https://sfile.chatglm.cn/images-ppt/6152a4988dfd.jpg",
        rating: 4.5,
        reviewCount: 124,
        category: "Men, Casual"
    },
    {
        name: "Active Sprint",
        price: 145.00,
        image: "https://sfile.chatglm.cn/images-ppt/e20163ee7844.jpg",
        rating: 5,
        reviewCount: 98,
        category: "Men, Running"
    },
    {
        name: "Beach Walkers",
        price: 110.00,
        image: "https://sfile.chatglm.cn/images-ppt/05ef68b2122d.jpg",
        rating: 4,
        reviewCount: 76,
        category: "Men, Sandals"
    }
];

const importData = async () => {
    try {
        await Product.deleteMany();

        await Product.insertMany(products);

        console.log('Data Imported!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

const destroyData = async () => {
    try {
        await Product.deleteMany();

        console.log('Data Destroyed!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

if (process.argv[2] === '-d') {
    destroyData();
} else {
    importData();
}
