$body = @{ 
    customerEmail='test@example.com'
    customerName='Test User'
    items=@(@{id=1; name='Classic Leather Jacket'; price=299.99; quantity=1})
    total=299.99
    shippingAddress=@{name='Test User'; address='123 Test St'; city='City'; zipCode='12345'}
    paymentMethod='card'
} | ConvertTo-Json -Depth 5

Write-Host "Posting order..."
try {
    $res = Invoke-RestMethod -Uri 'http://localhost:3001/api/place-order' -Method Post -ContentType 'application/json' -Body $body -ErrorAction Stop
    Write-Host "POST response:"
    $res | ConvertTo-Json -Depth 5 | Write-Host
} catch {
    Write-Host "POST error:`n$_"
}

Write-Host "Fetching orders..."
try {
    $res2 = Invoke-RestMethod -Uri 'http://localhost:3001/api/orders/test@example.com' -Method Get -ErrorAction Stop
    Write-Host "GET response:"
    $res2 | ConvertTo-Json -Depth 5 | Write-Host
} catch {
    Write-Host "GET error:`n$_"
}
