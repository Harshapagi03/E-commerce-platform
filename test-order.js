(async () => {
  try {
    const orderData = {
      customerEmail: 'test@example.com',
      customerName: 'Test User',
      items: [{ id: 1, name: 'Classic Leather Jacket', price: 299.99, quantity: 1 }],
      total: 299.99,
      shippingAddress: { name: 'Test User', address: '123 Test St', city: 'City', zipCode: '12345' },
      paymentMethod: 'card'
    };

    const postRes = await fetch('http://localhost:3001/api/place-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });
    console.log('POST status:', postRes.status);
    let postBody;
    try {
      postBody = await postRes.json();
      console.log('=== POST /place-order ===');
      console.log(JSON.stringify(postBody, null, 2));
    } catch (e) {
      postBody = await postRes.text();
      console.log('POST response (text):');
      console.log(postBody);
    }

    const getRes = await fetch('http://localhost:3001/api/orders/test@example.com');
    console.log('GET status:', getRes.status);
    try {
      const getJson = await getRes.json();
      console.log('=== GET /orders/test@example.com ===');
      console.log(JSON.stringify(getJson, null, 2));
    } catch (e) {
      const txt = await getRes.text();
      console.log('GET response (text):');
      console.log(txt);
    }
  } catch (err) {
    console.error('Error during test order:', err);
  }
})();