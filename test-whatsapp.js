console.log('🏁 Starting WhatsApp Test Script...');

try {
    const twilio = require('twilio');
    require('dotenv').config();

    // Load Twilio Config
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const whatsappNumber = process.env.TWILIO_WHATSAPP_NUMBER;

    if (!accountSid || !authToken || !whatsappNumber) {
        console.error('❌ Error: Twilio configuration missing in .env');
        console.log('Current keys found:', {
            hasSid: !!accountSid,
            hasToken: !!authToken,
            hasNumber: !!whatsappNumber
        });
        process.exit(1);
    }

    const client = new twilio(accountSid, authToken);
    console.log('✅ Twilio client initialized');

    // Test Data
    const rawRecipient = process.argv[2]; // Pass recipient as argument: node test-whatsapp.js +1234567890
    if (!rawRecipient) {
        console.error('❌ Error: Please provide a recipient phone number.');
        console.log('Usage: node test-whatsapp.js +1234567890');
        process.exit(1);
    }

    // Normalize phone number
    const testRecipient = '+' + rawRecipient.replace(/\D/g, '');

    const orderData = {
        customerName: 'Test User',
        orderId: 'TEST-12345',
        total: 99.99,
        trackingNumber: 'TRK-TEST-999'
    };

    async function testWhatsApp() {
        console.log(`📤 Testing WhatsApp message to: ${testRecipient}`);
        try {
            const message = await client.messages.create({
                from: whatsappNumber,
                body: `*LUXE Test notification*\n\nHi ${orderData.customerName},\n\nThis is a test notification for order *${orderData.orderId}*.\nTotal: $${orderData.total.toFixed(2)}\n\nIf you see this, your integration is working!`,
                to: `whatsapp:${testRecipient}`
            });
            console.log(`✅ Success! Message SID: ${message.sid}`);
        } catch (error) {
            console.error('❌ Failed:', error.message);
            if (error.code === 21608) {
                console.log('💡 TIP: Recipient has NOT joined the sandbox. Send "join <keyword>" to the Twilio number first.');
            }
        }
    }

    testWhatsApp();

} catch (globalError) {
    console.error('❌ Critical Error during script startup:', globalError);
}
