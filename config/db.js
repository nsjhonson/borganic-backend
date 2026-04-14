import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Product from '../models/Product.js';

let mongoServer;

const seedDB = async () => {
    const count = await Product.countDocuments();
    if(count === 0) {
        const mockUserId = new mongoose.Types.ObjectId();
        await Product.insertMany([
            { _id: "60df00000000000000000001", name: 'Snake Plant (Premium)', brand: 'B Organic', price: 299, image: '/images/instagram/user_art_1.jpg', description: 'Beautiful premium snake plant shown in a bright red pot.', countInStock: 50, rating: 4.8, numReviews: 120, category: 'Indoor', user: mockUserId },
            { _id: "60df00000000000000000002", name: 'Philodendron Birkin', brand: 'B Organic', price: 349, image: '/images/instagram/user_art_2.jpg', description: 'A gorgeous Philodendron Birkin in a deep blue designer pot.', countInStock: 25, rating: 5.0, numReviews: 85, category: 'Indoor', user: mockUserId },
            { _id: "60df00000000000000000003", name: 'Mystic Occult Sigil', brand: 'B Organic', price: 666, image: '/images/instagram/user_art_3.jpg', description: 'A deep, mysterious, limited edition art print incorporating ancient symbology.', countInStock: 6, rating: 4.9, numReviews: 66, category: 'Art', user: mockUserId },
            { _id: "60df00000000000000000004", name: 'Aloe Vera', brand: 'B Organic', price: 199, image: '/images/instagram/real_ig_5.jpg', description: 'A wonderful succulent that serves as a medicinal plant for skin burns and cuts. Looks great on any sunny windowsill.', countInStock: 0, rating: 4.9, numReviews: 200, category: 'Succulent', user: mockUserId },
        ]);
        console.log('Database successfully seeded!');
    }
}

const connectDB = async () => {
    try {
        let mongoUri = process.env.MONGO_URI;

        if (!mongoUri || mongoUri.includes('PASTE_YOUR_PASSWORD_HERE') || mongoUri.includes('localhost')) {
             console.log("No valid live Atlas MongoDB URI detected. Spinning up Local Sandbox Memory Server...");
             mongoServer = await MongoMemoryServer.create();
             mongoUri = mongoServer.getUri();
        }

        const conn = await mongoose.connect(mongoUri);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        await seedDB();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

export default connectDB;
