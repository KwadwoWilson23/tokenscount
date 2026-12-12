import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useSolanaKit } from '@/features/core/data-access/solana-kit'

export const TokenIntelligenceDashboard = ({ initialAddress }: { initialAddress?: string }) => {
  const [address, setAddress] = useState<string>(initialAddress || '')
  const [tokens, setTokens] = useState<any[]>([])
  const [favorites, setFavorites] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const { connectedWallet } = useSolanaKit()
  const navigation = useNavigation()

  useEffect(() => {
    // Load favorites from storage or initialize
    const stored = JSON.parse(localStorage.getItem('tokenlens_favorites') || '[]')
    setFavorites(stored)
  }, [])

  useEffect(() => {
    let mounted = true
    let timeoutId: NodeJS.Timeout

    const loadTokens = async () => {
      if (!address && !connectedWallet()) return

      const walletAddress = connectedWallet()?.address || address
      if (!walletAddress) {
        setLoading(false)
        return
      }

      setLoading(true)
      timeoutId = setTimeout(async () => {
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}?address=${encodeURIComponent(walletAddress)}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          })
          const data = await response.json()
          if (mounted && response.ok) {
            setTokens(data.tokens || [])
            setRefreshing(false)
          } else if (mounted) {
            alert(data.error || 'Failed to fetch token information')
            setRefreshing(false)
          }
        } catch (error) {
          if (mounted) {
            alert('Failed to connect to backend')
            setRefreshing(false)
          }
        } finally {
          if (mounted) setLoading(false)
        }
      }, 500)
    }

    loadTokens()

    return () => {
      mounted = false
      clearTimeout(timeoutId)
    }
  }, [address])

  const toggleFavorite = (token: any) => {
    setFavorites(prev => {
      if (prev.includes(token.address)) {
        return prev.filter((t: string) => t !== token.address)
      } else {
        return [...prev, token.address]
      }
    })
    localStorage.setItem('tokenlens_favorites', JSON.stringify(favorites))
  }

  const isFavorite = (token: any) => favorites.includes(token.address)

  const handleRefresh = () => {
    setRefreshing(true)
    setAddress('')
    setTokens([])
    setTimeout(() => {
      setRefreshing(false)
    }, 500)
  }

  return (
    <ScrollView
      style={intelligenceStyles.scrollView}
      contentContainerStyle={intelligenceStyles.content}
    >
      <View style={intelligenceStyles.header}>
        <Text style={intelligenceStyles.title}>Token Intelligence</Text>
        <Text style={intelligenceStyles.subtitle}>View detailed information and analytics for your Solana tokens</Text>
      </View>
    </ScrollView>
  )
}

const intelligenceStyles = StyleSheet.create({
  scrollView: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: { fontSize: 20, fontWeight: 600, color: '#111827' },
  subtitle: { color: '#6B7280', fontSize: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
})