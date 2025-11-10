'use client'

import { useState, useRef, useEffect } from 'react'

interface Message {
  role: 'user' | 'agent'
  text: string
}

interface Product {
  name: string
  price: string
}

export default function Home() {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [error, setError] = useState('')
  const recognitionRef = useRef<any>(null)
  const synthRef = useRef<SpeechSynthesis | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthRef.current = window.speechSynthesis

      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition
        recognitionRef.current = new SpeechRecognition()
        recognitionRef.current.continuous = false
        recognitionRef.current.interimResults = false
        recognitionRef.current.lang = 'en-IN'

        recognitionRef.current.onresult = async (event: any) => {
          const transcript = event.results[0][0].transcript
          setMessages(prev => [...prev, { role: 'user', text: transcript }])
          setIsListening(false)

          await handleUserMessage(transcript)
        }

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error)
          setError('Speech recognition error. Please try again.')
          setIsListening(false)
        }

        recognitionRef.current.onend = () => {
          setIsListening(false)
        }
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      if (synthRef.current) {
        synthRef.current.cancel()
      }
    }
  }, [])

  const handleUserMessage = async (userText: string) => {
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText, history: messages })
      })

      const data = await response.json()

      if (data.error) {
        setError(data.error)
        return
      }

      setMessages(prev => [...prev, { role: 'agent', text: data.response }])

      if (data.products) {
        setProducts(data.products)
      }

      speak(data.response)
    } catch (err) {
      setError('Failed to get response. Please try again.')
      console.error(err)
    }
  }

  const speak = (text: string) => {
    if (synthRef.current) {
      synthRef.current.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'en-IN'
      utterance.rate = 0.9
      utterance.pitch = 1

      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => setIsSpeaking(false)

      synthRef.current.speak(utterance)
    }
  }

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setError('')
      setIsListening(true)
      recognitionRef.current.start()
    }
  }

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    }
  }

  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel()
      setIsSpeaking(false)
    }
  }

  return (
    <div className="container">
      <div className="header">
        <h1 className="logo">VARHA</h1>
        <p className="tagline">Premium Indian Ethnic Wear</p>
      </div>

      <div className="voice-interface">
        <div className="status">
          <div className="status-text">
            {isListening ? 'Listening...' : isSpeaking ? 'Speaking...' : 'Ready to help you'}
          </div>
          {(isListening || isSpeaking) && (
            <div className="wave-container">
              <div className="wave-bar"></div>
              <div className="wave-bar"></div>
              <div className="wave-bar"></div>
              <div className="wave-bar"></div>
              <div className="wave-bar"></div>
              <div className="wave-bar"></div>
              <div className="wave-bar"></div>
            </div>
          )}
        </div>

        <div className="controls">
          {!isListening ? (
            <button className="btn btn-primary" onClick={startListening}>
              🎤 Start Speaking
            </button>
          ) : (
            <button className="btn btn-secondary" onClick={stopListening}>
              ⏸️ Stop
            </button>
          )}
          {isSpeaking && (
            <button className="btn btn-secondary" onClick={stopSpeaking}>
              🔇 Mute
            </button>
          )}
        </div>

        {messages.length > 0 && (
          <div className="transcript">
            <div className="transcript-title">Conversation</div>
            {messages.map((msg, idx) => (
              <div key={idx} className={`message message-${msg.role}`}>
                <div className="message-label">{msg.role === 'user' ? 'You' : 'Varha Assistant'}</div>
                <div className="message-text">{msg.text}</div>
              </div>
            ))}
          </div>
        )}

        {products.length > 0 && (
          <div className="products">
            <div className="products-title">Recommended Products</div>
            <div className="product-grid">
              {products.map((product, idx) => (
                <div key={idx} className="product-card">
                  <div className="product-name">{product.name}</div>
                  <div className="product-price">{product.price}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {error && <div className="error">{error}</div>}
      </div>
    </div>
  )
}
