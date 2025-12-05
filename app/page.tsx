'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Heart, Share2, RefreshCw, ChevronLeft, Copy, ExternalLink } from 'lucide-react'

interface QuoteData {
  result: {
    quote: string
    attribution: string
    quote_id: string
    character_count: number
    themes: string[]
  }
  status: string
  confidence: number
  metadata: {
    processing_time: string
    sources_used: string[]
    timestamp: string
  }
}

interface SavedQuote {
  id: string
  quote: string
  attribution: string
  savedAt: number
}

type Page = 'home' | 'favorites' | 'about'

export default function HomePage() {
  const [currentQuote, setCurrentQuote] = useState<QuoteData | null>(null)
  const [savedQuotes, setSavedQuotes] = useState<SavedQuote[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState<Page>('home')
  const [shareOpen, setShareOpen] = useState(false)
  const [copySuccess, setCopySuccess] = useState(false)
  const [isHydrated, setIsHydrated] = useState(false)

  // Load saved quotes from localStorage on mount
  useEffect(() => {
    setIsHydrated(true)
    const saved = localStorage.getItem('savedQuotes')
    if (saved) {
      setSavedQuotes(JSON.parse(saved))
    }
  }, [])

  // Fetch initial quote on mount
  useEffect(() => {
    if (isHydrated && page === 'home') {
      fetchQuote()
    }
  }, [isHydrated, page])

  const fetchQuote = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: 'new quote',
          agent_id: '6932c1831f3e985c1e35c332',
        }),
      })

      const data = await response.json()

      if (data.success && data.response) {
        const quoteData: QuoteData = {
          result: {
            quote: data.response?.result?.quote ?? data.response?.quote ?? 'No quote available',
            attribution: data.response?.result?.attribution ?? data.response?.attribution ?? '— Franz Kafka',
            quote_id: data.response?.result?.quote_id ?? data.response?.quote_id ?? `quote_${Date.now()}`,
            character_count: data.response?.result?.character_count ?? 0,
            themes: data.response?.result?.themes ?? [],
          },
          status: 'success',
          confidence: data.response?.confidence ?? 0.95,
          metadata: {
            processing_time: data.response?.metadata?.processing_time ?? '1s',
            sources_used: data.response?.metadata?.sources_used ?? ['Letters to Milena Knowledge Base'],
            timestamp: data.response?.metadata?.timestamp ?? new Date().toISOString(),
          },
        }
        setCurrentQuote(quoteData)
      }
    } catch (error) {
      console.error('Error fetching quote:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleSaveQuote = () => {
    if (!currentQuote) return

    const quoteId = currentQuote.result.quote_id
    const isSaved = savedQuotes.some((q) => q.id === quoteId)

    if (isSaved) {
      const updated = savedQuotes.filter((q) => q.id !== quoteId)
      setSavedQuotes(updated)
      localStorage.setItem('savedQuotes', JSON.stringify(updated))
    } else {
      const newSavedQuote: SavedQuote = {
        id: quoteId,
        quote: currentQuote.result.quote,
        attribution: currentQuote.result.attribution,
        savedAt: Date.now(),
      }
      const updated = [...savedQuotes, newSavedQuote]
      setSavedQuotes(updated)
      localStorage.setItem('savedQuotes', JSON.stringify(updated))
    }
  }

  const isQuoteSaved = currentQuote ? savedQuotes.some((q) => q.id === currentQuote.result.quote_id) : false

  const copyToClipboard = () => {
    if (!currentQuote) return
    const text = `"${currentQuote.result.quote}"\n\n${currentQuote.result.attribution}`
    navigator.clipboard.writeText(text)
    setCopySuccess(true)
    setTimeout(() => setCopySuccess(false), 2000)
  }

  const removeSavedQuote = (id: string) => {
    const updated = savedQuotes.filter((q) => q.id !== id)
    setSavedQuotes(updated)
    localStorage.setItem('savedQuotes', JSON.stringify(updated))
  }

  if (!isHydrated) {
    return null
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FDF6E3' }}>
      {/* Main Quote View */}
      {page === 'home' && (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
          <div className="w-full max-w-2xl">
            {/* Header */}
            <div className="text-center mb-12">
              <h1 className="text-4xl font-serif mb-2" style={{ color: '#3C2415' }}>
                Letters to Milena
              </h1>
              <p className="text-sm" style={{ color: '#666' }}>
                Franz Kafka
              </p>
            </div>

            {/* Quote Card */}
            {loading ? (
              <Card className="bg-white border-2 mb-8 h-64 flex items-center justify-center">
                <CardContent>
                  <p style={{ color: '#999' }}>Loading quote...</p>
                </CardContent>
              </Card>
            ) : currentQuote ? (
              <Card className="bg-white border-2 border-gray-200 mb-8 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-12 text-center">
                  <div className="mb-6">
                    <p className="text-2xl md:text-3xl font-serif leading-relaxed" style={{ color: '#3C2415' }}>
                      "{currentQuote.result.quote}"
                    </p>
                  </div>
                  <p className="text-sm" style={{ color: '#666' }}>
                    {currentQuote.result.attribution}
                  </p>
                </CardContent>
              </Card>
            ) : null}

            {/* Action Buttons */}
            <div className="flex justify-center gap-4 mb-8">
              <Button
                variant="ghost"
                size="lg"
                onClick={toggleSaveQuote}
                className="rounded-full w-14 h-14 p-0 flex items-center justify-center"
              >
                <Heart
                  size={24}
                  fill={isQuoteSaved ? '#3C2415' : 'none'}
                  color={isQuoteSaved ? '#3C2415' : '#999'}
                />
              </Button>

              <Button
                variant="ghost"
                size="lg"
                onClick={fetchQuote}
                disabled={loading}
                className="rounded-full w-14 h-14 p-0 flex items-center justify-center"
              >
                <RefreshCw size={24} color="#3C2415" />
              </Button>

              <Button
                variant="ghost"
                size="lg"
                onClick={() => setShareOpen(true)}
                className="rounded-full w-14 h-14 p-0 flex items-center justify-center"
              >
                <Share2 size={24} color="#3C2415" />
              </Button>
            </div>

            {/* Bottom Navigation */}
            <div className="flex justify-center gap-4 mt-12">
              <Button
                variant="ghost"
                onClick={() => setPage('home')}
                className="px-6 py-2"
                style={{
                  color: page === 'home' ? '#3C2415' : '#999',
                  borderBottom: page === 'home' ? '2px solid #3C2415' : 'none',
                }}
              >
                Home
              </Button>
              <Button
                variant="ghost"
                onClick={() => setPage('favorites')}
                className="px-6 py-2"
                style={{
                  color: page === 'favorites' ? '#3C2415' : '#999',
                  borderBottom: page === 'favorites' ? '2px solid #3C2415' : 'none',
                }}
              >
                Favorites ({savedQuotes.length})
              </Button>
              <Button
                variant="ghost"
                onClick={() => setPage('about')}
                className="px-6 py-2"
                style={{
                  color: page === 'about' ? '#3C2415' : '#999',
                  borderBottom: page === 'about' ? '2px solid #3C2415' : 'none',
                }}
              >
                About
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Favorites Page */}
      {page === 'favorites' && (
        <div className="min-h-screen p-4">
          <div className="w-full max-w-2xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8 mt-8">
              <Button variant="ghost" size="icon" onClick={() => setPage('home')}>
                <ChevronLeft size={24} color="#3C2415" />
              </Button>
              <h1 className="text-3xl font-serif" style={{ color: '#3C2415' }}>
                Saved Quotes
              </h1>
            </div>

            {/* Quotes List */}
            {savedQuotes.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-lg" style={{ color: '#999' }}>
                  No saved quotes yet
                </p>
                <p className="text-sm" style={{ color: '#999' }}>
                  Start saving your favorite passages to revisit them later
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {savedQuotes.map((quote) => (
                  <Card key={quote.id} className="bg-white border-2 border-gray-200">
                    <CardContent className="p-6">
                      <p className="text-lg font-serif mb-3" style={{ color: '#3C2415' }}>
                        "{quote.quote}"
                      </p>
                      <p className="text-xs mb-4" style={{ color: '#666' }}>
                        {quote.attribution}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSavedQuote(quote.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Remove
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Bottom Navigation */}
            <div className="flex justify-center gap-4 mt-12 mb-8">
              <Button
                variant="ghost"
                onClick={() => setPage('home')}
                className="px-6 py-2"
                style={{
                  color: page === 'home' ? '#3C2415' : '#999',
                  borderBottom: page === 'home' ? '2px solid #3C2415' : 'none',
                }}
              >
                Home
              </Button>
              <Button
                variant="ghost"
                onClick={() => setPage('favorites')}
                className="px-6 py-2"
                style={{
                  color: page === 'favorites' ? '#3C2415' : '#999',
                  borderBottom: page === 'favorites' ? '2px solid #3C2415' : 'none',
                }}
              >
                Favorites ({savedQuotes.length})
              </Button>
              <Button
                variant="ghost"
                onClick={() => setPage('about')}
                className="px-6 py-2"
                style={{
                  color: page === 'about' ? '#3C2415' : '#999',
                  borderBottom: page === 'about' ? '2px solid #3C2415' : 'none',
                }}
              >
                About
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* About Page */}
      {page === 'about' && (
        <div className="min-h-screen p-4">
          <div className="w-full max-w-2xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8 mt-8">
              <Button variant="ghost" size="icon" onClick={() => setPage('home')}>
                <ChevronLeft size={24} color="#3C2415" />
              </Button>
              <h1 className="text-3xl font-serif" style={{ color: '#3C2415' }}>
                About
              </h1>
            </div>

            {/* Content */}
            <Card className="bg-white border-2 border-gray-200">
              <CardContent className="p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-serif mb-3" style={{ color: '#3C2415' }}>
                    About This App
                  </h2>
                  <p className="leading-relaxed" style={{ color: '#666' }}>
                    Letters to Milena is a daily quote application dedicated to the intimate correspondence between Franz
                    Kafka and his beloved Milena Jesenská. Each visit presents a randomly selected passage from this
                    profound collection, inviting moments of reflection and contemplation.
                  </p>
                </div>

                <div>
                  <h2 className="text-xl font-serif mb-3" style={{ color: '#3C2415' }}>
                    About the Source
                  </h2>
                  <p className="leading-relaxed" style={{ color: '#666' }}>
                    These letters represent some of Kafka's most personal and philosophical writing, exploring themes of
                    love, longing, distance, and the human condition. The quotes are sourced from publicly available
                    translations of Kafka's correspondence.
                  </p>
                </div>

                <div>
                  <h2 className="text-xl font-serif mb-3" style={{ color: '#3C2415' }}>
                    How to Use
                  </h2>
                  <p className="leading-relaxed" style={{ color: '#666' }}>
                    Click the refresh button to explore new passages. Save your favorite quotes using the heart icon to
                    revisit them in your Favorites collection. Share quotes with others using the share button.
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <p className="text-xs" style={{ color: '#999' }}>
                    Franz Kafka (1883-1924)
                  </p>
                  <p className="text-xs" style={{ color: '#999' }}>
                    Letters to Milena is a collection of correspondence written between 1920-1923
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Bottom Navigation */}
            <div className="flex justify-center gap-4 mt-12 mb-8">
              <Button
                variant="ghost"
                onClick={() => setPage('home')}
                className="px-6 py-2"
                style={{
                  color: page === 'home' ? '#3C2415' : '#999',
                  borderBottom: page === 'home' ? '2px solid #3C2415' : 'none',
                }}
              >
                Home
              </Button>
              <Button
                variant="ghost"
                onClick={() => setPage('favorites')}
                className="px-6 py-2"
                style={{
                  color: page === 'favorites' ? '#3C2415' : '#999',
                  borderBottom: page === 'favorites' ? '2px solid #3C2415' : 'none',
                }}
              >
                Favorites ({savedQuotes.length})
              </Button>
              <Button
                variant="ghost"
                onClick={() => setPage('about')}
                className="px-6 py-2"
                style={{
                  color: page === 'about' ? '#3C2415' : '#999',
                  borderBottom: page === 'about' ? '2px solid #3C2415' : 'none',
                }}
              >
                About
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Share Dialog */}
      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent className="bg-white border-2 border-gray-200">
          <DialogTitle style={{ color: '#3C2415' }}>Share Quote</DialogTitle>
          <DialogDescription>Copy the quote or share it on social media</DialogDescription>

          <div className="space-y-4 mt-4">
            {/* Copy Option */}
            <Button
              onClick={copyToClipboard}
              className="w-full flex items-center gap-2"
              style={{
                backgroundColor: copySuccess ? '#4CAF50' : '#3C2415',
                color: 'white',
              }}
            >
              <Copy size={18} />
              {copySuccess ? 'Copied!' : 'Copy Quote'}
            </Button>

            {/* Twitter Share */}
            <Button
              onClick={() => {
                if (!currentQuote) return
                const text = `"${currentQuote.result.quote}"\n\n${currentQuote.result.attribution}`
                const encoded = encodeURIComponent(text)
                window.open(
                  `https://twitter.com/intent/tweet?text=${encoded}&url=https://letters-to-milena.app`,
                  '_blank'
                )
              }}
              variant="outline"
              className="w-full flex items-center gap-2"
              style={{ color: '#3C2415', borderColor: '#3C2415' }}
            >
              <ExternalLink size={18} />
              Share on Twitter
            </Button>

            {/* Facebook Share */}
            <Button
              onClick={() => {
                if (!currentQuote) return
                window.open(
                  `https://www.facebook.com/sharer/sharer.php?u=https://letters-to-milena.app`,
                  '_blank'
                )
              }}
              variant="outline"
              className="w-full flex items-center gap-2"
              style={{ color: '#3C2415', borderColor: '#3C2415' }}
            >
              <ExternalLink size={18} />
              Share on Facebook
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
