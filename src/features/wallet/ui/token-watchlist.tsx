import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
  TextInput,
} from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useSolanaKit } from '@/features/core/data-access/solana-kit'

export const TokenWatchlistScreen = () => {
  const navigation = useNavigation()
  const { connectedWallet } = useSolanaKit()
  const wallet = connectedWallet()

  // Load watchlist from storage
  const [watchlist, setWatchlist] = useState<string[]>(() => {
    const stored = localStorage.getItem('tokenlens_watchlist')
    return stored ? JSON.parse(stored) : []
  })

  const [tokens, setTokens] = useState<any[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [newAddress, setNewAddress] = useState<string>('')

  useEffect(() => {
    loadTokensFromBackend()
  }, [watchlist])

  const loadTokensFromBackend = async () => {
    if (watchlist.length === 0) {
      setTokens([])
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const addresses = watchlist.join(',')
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}?addresses=${encodeURIComponent(addresses)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      const data = await response.json()
      if (response.ok) {
        setTokens(data.tokens || [])
      } else {
        Alert.alert('Error', data.error || 'Failed to fetch watchlist data')
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to connect to backend')
    } finally {
      setLoading(false)
    }
  }

  const handleAddToken = () => {
    if (!newAddress.trim()) {
      Alert.alert('Error', 'Please enter a token address')
      return
    }
    setWatchlist(prev => {
      if (prev.includes(newAddress)) {
        return prev
      } else {
        return [...prev, newAddress]
      }
    })
    localStorage.setItem('tokenlens_watchlist', JSON.stringify(watchlist))
    setNewAddress('')
  }

  const isInWatchlist = (address: string) => watchlist.includes(address)

  return (
    <ScrollView
      style={watchlistStyles.scrollView}
      contentContainerStyle={watchlistStyles.content}
    >
      <View style={watchlistStyles.header}>
        <Text style={watchlistStyles.title}>Smart Watchlist</Text>
        <Text style={watchlistStyles.subtitle}>Manage your favorite tokens</Text>
      </View>

      {wallet && (
        <View style={watchlistStyles.walletInfo}>
          <Text style={watchlistStyles.walletAddress}>
            Connected: {wallet.address?.slice(0, 6) + '...'}
          </Text>
        </View>
      )}

      {/* Add Token Form */}
      <View style={watchlistStyles.card}>
        <View style={watchlistStyles.inputRow}>
          <TextInput
            placeholder="Enter token mint address..."
            value={newAddress}
            onChangeText={setNewAddress}
            autoCapitalize="none"
            style={watchlistStyles.input}
          />
          <TouchableOpacity style={watchlistStyles.addButton} onPress={handleAddToken}>
            <Text style={watchlistStyles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tokens List */}
      {loading && (
        <ActivityIndicator size="large" color="#208AEF" style={watchlistStyles.loader} />
      )}

      {tokens.length === 0 && !loading && (
        <View style={watchlistStyles.emptyState}>
          <Text style={watchlistStyles.emptyText}>No tokens in watchlist</Text>
          <Text style={watchlistStyles.emptySubText}>Add tokens above to track their performance</Text>
        </View>
      )}

      {tokens.length > 0 && (
        <View>
          {tokens.map((token: any, index: number) => (
            <TouchableOpacity
              key={index}
              style={watchlistStyles.tokenRow}
              onPress={() => navigation.navigate('TokenIntelligence', { address: token.address })}
            >
              <View style={watchlistStyles.tokenLeft}>
                <Text style={watchlistStyles.tokenName}>{token.name || token.symbol}</Text>
                <Text style={watchlistStyles.tokenSymbol}>{token.symbol}</Text>
              </View>

              <View style={watchlistStyles.tokenRight}>
                <Text style={watchlistStyles.tokenPrice}>
                  ${token.price?.toFixed(4) || '—'}
                </Text>
                {isInWatchlist(token.address) ? (
                  <TouchableOpacity
                    style={watchlistStyles.removeButton}
                    onPress={() => setWatchlist(prev => prev.filter((a: string) => a !== token.address))}
                  >
                    <Text style={watchlistStyles.removeText}>Remove</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={watchlistStyles.addButtonSmall}
                    onPress={() => setWatchlist(prev => [...prev, token.address])}
                  >
                    <Text style={watchlistStyles.addText}>Add</Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  )
}

const watchlistStyles = StyleSheet.create({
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
  walletInfo: { marginBottom: 12, fontSize: 13, color: '#6B7280' },
  walletAddress: {
    fontFamily: 'monospace',
    color: '#374151',
  },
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
  marginBottom: { marginBottom: 16 },
  inputRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#E5E7EB', paddingBottom: 8 },
  input: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderColor: '#D1D5DB',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 14,
    fontSize: 14,
  },
  addButton: {
    backgroundColor: '#208AEF',
    borderRadius: 8,
    paddingVertical: 10,
    minWidth: 60,
    alignItems: 'center',
  },
  addButtonText: { color: 'white', fontWeight: 500, fontSize: 12 },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    height: 200,
  },
  emptyText: { fontSize: 16, color: '#6B7280', marginBottom: 4 },
  emptySubText: { color: '#9CA3AF', fontSize: 12 },
  tokenRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    marginVertical: 4,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
  },
  tokenLeft: { flex: 1 },
  tokenName: { fontSize: 15, fontWeight: 500, color: '#111827' },
  tokenSymbol: { color: '#6B7280', fontSize: 11, marginLeft: 4 },
  tokenRight: { flex: 1, textAlign: 'right' },
  tokenPrice: { fontSize: 14, fontWeight: 500, color: '#111827' },
  removeButton: {
    backgroundColor: '#EF4444',
    borderRadius: 8,
    paddingVertical: 6,
    minWidth: 50,
    alignItems: 'center',
  },
  removeText: { color: 'white', fontWeight: 500, fontSize: 10 },
  addButtonSmall: {
    backgroundColor: '#208AEF',
    borderRadius: 8,
    paddingVertical: 6,
    minWidth: 40,
    alignItems: 'center',
  },
  addText: { color: 'white', fontWeight: 500, fontSize: 10 },
  loader: { marginVertical: 20 },
})