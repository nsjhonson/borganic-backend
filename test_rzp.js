const Razorpay = require('razorpay');
const instance = new Razorpay({
    key_id: 'rzp_test_Scxul5jZYFxORg',
    key_secret: 'q2j2IWHUqcFml6GGBdcoi6hq',
});
instance.orders.create({
    amount: 100, currency: 'INR', receipt: 'receipt'
}).then(console.log).catch(err => console.error("ERR", err));
