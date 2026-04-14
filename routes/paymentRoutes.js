import express from 'express';
import Razorpay from 'razorpay';
import dotenv from 'dotenv';
import crypto from 'crypto';
import Order from '../models/Order.js';

dotenv.config();

const router = express.Router();

router.post('/razorpay', async (req, res) => {
    try {
        const key_id = process.env.RAZORPAY_KEY_ID;
        const key_secret = process.env.RAZORPAY_KEY_SECRET;

        // Smart Simulator Mode for local development without keys
        if (!key_id || key_id === 'rzp_test_mockedKeyId') {
            console.log("Razorpay keys missing - entering mock mode");
            return res.json({
                id: `order_mock_${Math.floor(Math.random() * 100000)}`,
                amount: Math.round(Number(req.body.amount) * 100),
                currency: "INR"
            });
        }

        const instance = new Razorpay({
            key_id: key_id,
            key_secret: key_secret,
        });

        const options = {
            amount: Math.round(Number(req.body.amount) * 100), // amount in paise
            currency: "INR",
            receipt: `receipt_order_${Math.floor(Math.random() * 10000)}`,
        };

        const order = await instance.orders.create(options);
        if (!order) return res.status(500).send("Razorpay API Error");
        res.json(order);
    } catch (error) {
        console.error("Razorpay error: ", error);
        res.status(500).send(error);
    }
});

router.post('/stripe', (req, res) => {
    res.json({ clientSecret: 'mock_client_secret' });
});

router.post('/verify', async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderDetails, userInfo } = req.body;
        
        // Ensure keys exist or fall back to mock allowing developer testing smoothly
        const secret = process.env.RAZORPAY_KEY_SECRET;
        if (!secret || secret === 'PASTE_YOUR_FULL_SECRET_HERE') {
             // Mock Success
             return res.status(200).json({ message: "Mock verification successful" });
        }

        const sign = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSign = crypto
            .createHmac("sha256", secret)
            .update(sign.toString())
            .digest("hex");

        if (razorpay_signature === expectedSign) {
            // Payment verified seamlessly! Archive into actual DB
            const newOrder = new Order({
                user: userInfo?._id || '000000000000000000000000', // Mock ObjectId if no logged in
                orderItems: orderDetails.cartItems,
                shippingAddress: {
                    address: orderDetails.form.address,
                    city: orderDetails.form.city,
                    state: orderDetails.form.state,
                    pincode: orderDetails.form.pincode
                },
                paymentMethod: 'Razorpay',
                itemsPrice: orderDetails.subtotal,
                taxPrice: orderDetails.taxPrice,
                shippingPrice: orderDetails.shippingPrice,
                totalPrice: orderDetails.totalPrice,
                isPaid: true,
                paidAt: Date.now(),
                paymentResult: {
                    id: razorpay_payment_id,
                    status: 'success',
                    update_time: Date.now().toString(),
                    email_address: userInfo?.email || ''
                }
            });

            const savedOrder = await newOrder.save();
            return res.status(200).json({ message: "Payment verified completely", order: savedOrder });
        } else {
            return res.status(400).send("Invalid signature payload dispatched!");
        }
    } catch (error) {
        console.error("Verification Error: ", error);
        res.status(500).send(error.message);
    }
});

export default router;
