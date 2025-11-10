import { NextRequest, NextResponse } from 'next/server'

const PRODUCT_CATALOG = [
  { name: 'Silk Saree - Royal Blue', price: '₹8,999', category: 'saree', occasion: 'wedding' },
  { name: 'Banarasi Saree - Red', price: '₹12,499', category: 'saree', occasion: 'wedding' },
  { name: 'Cotton Saree - Green', price: '₹2,999', category: 'saree', occasion: 'casual' },
  { name: 'Designer Lehenga - Pink', price: '₹24,999', category: 'lehenga', occasion: 'wedding' },
  { name: 'Anarkali Suit - Maroon', price: '₹6,499', category: 'suit', occasion: 'festive' },
  { name: 'Palazzo Suit - Turquoise', price: '₹4,999', category: 'suit', occasion: 'casual' },
  { name: 'Sharara Set - Gold', price: '₹15,999', category: 'sharara', occasion: 'wedding' },
  { name: 'Kurti Set - White', price: '₹1,999', category: 'kurti', occasion: 'casual' },
  { name: 'Embroidered Kurta - Black', price: '₹3,499', category: 'kurti', occasion: 'festive' },
  { name: 'Chanderi Saree - Peach', price: '₹5,999', category: 'saree', occasion: 'festive' },
]

function getRelevantProducts(userMessage: string): any[] {
  const lowerMsg = userMessage.toLowerCase()
  let filtered = PRODUCT_CATALOG

  if (lowerMsg.includes('saree') || lowerMsg.includes('sari')) {
    filtered = filtered.filter(p => p.category === 'saree')
  } else if (lowerMsg.includes('lehenga')) {
    filtered = filtered.filter(p => p.category === 'lehenga')
  } else if (lowerMsg.includes('suit') || lowerMsg.includes('salwar')) {
    filtered = filtered.filter(p => p.category === 'suit')
  } else if (lowerMsg.includes('kurti') || lowerMsg.includes('kurta')) {
    filtered = filtered.filter(p => p.category === 'kurti')
  } else if (lowerMsg.includes('sharara')) {
    filtered = filtered.filter(p => p.category === 'sharara')
  }

  if (lowerMsg.includes('wedding') || lowerMsg.includes('marriage')) {
    filtered = filtered.filter(p => p.occasion === 'wedding')
  } else if (lowerMsg.includes('casual') || lowerMsg.includes('everyday')) {
    filtered = filtered.filter(p => p.occasion === 'casual')
  } else if (lowerMsg.includes('festive') || lowerMsg.includes('festival') || lowerMsg.includes('party')) {
    filtered = filtered.filter(p => p.occasion === 'festive')
  }

  return filtered.slice(0, 4)
}

function generateResponse(userMessage: string, products: any[]): string {
  const lowerMsg = userMessage.toLowerCase()

  if (lowerMsg.includes('hello') || lowerMsg.includes('hi') || lowerMsg.includes('hey')) {
    return "Namaste! Welcome to Varha. I'm your personal shopping assistant. How can I help you find the perfect ethnic wear today?"
  }

  if (lowerMsg.includes('help') || lowerMsg.includes('what can you do')) {
    return "I can help you explore our collection of sarees, lehengas, suits, kurtis, and more. Just tell me what occasion you're shopping for or what style you prefer!"
  }

  if (products.length > 0) {
    const categories = [...new Set(products.map(p => p.category))]
    return `I found some beautiful ${categories.join(' and ')} options for you! ${products.length === 1 ? 'This piece' : 'These pieces'} would be perfect. The prices range from ${products[products.length-1].price} to ${products[0].price}. Would you like to know more about any of these?`
  }

  if (lowerMsg.includes('price') || lowerMsg.includes('cost') || lowerMsg.includes('budget')) {
    return "Our collection ranges from affordable everyday wear starting at ₹1,999 to premium bridal wear up to ₹25,000. What's your budget range?"
  }

  if (lowerMsg.includes('size') || lowerMsg.includes('fitting')) {
    return "All our garments are available in sizes S to XXL. We also offer custom stitching and alterations. Would you like to know more?"
  }

  if (lowerMsg.includes('delivery') || lowerMsg.includes('shipping')) {
    return "We offer free delivery across India within 5-7 business days. Express delivery is available for ₹299. International shipping is also available."
  }

  if (lowerMsg.includes('return') || lowerMsg.includes('exchange')) {
    return "We have a 7-day easy return and exchange policy. If you're not satisfied with your purchase, we'll gladly help you exchange or return it."
  }

  return "That's a great choice! Let me show you some options. You can also tell me about the occasion, your preferred color, or your budget to help me find the perfect outfit for you."
}

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json()

    const products = getRelevantProducts(message)
    const response = generateResponse(message, products)

    return NextResponse.json({
      response,
      products: products.length > 0 ? products : undefined
    })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    )
  }
}
