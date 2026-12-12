import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
} from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useSolanaKit } from '@/features/core/data-access/solana-kit'

export const TokenScannerScreen = () => {
  const [address, setAddress] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [tokenInfo, setTokenInfo] = useState<any>(null)
  const { connectWallet, connectedWallet } = useSolanaKit()
  const navigation = useNavigation()

  // Initialize address on mount
  useEffect(() => {
    setAddress('')
  }, [])

  const handleScan = () => {
    Alert.alert('QR Scan', 'QR code scanning is not yet implemented in this demo. Please enter the token address manually.')
  }

  const handleSearch = async () => {
    if (!address) {
      Alert.alert('Error', 'Please enter a token address')
      return
    }
    setLoading(true)
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}?address=${encodeURIComponent(address)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      const data = await response.json()
      if (response.ok) {
        setTokenInfo(data)
      } else {
        Alert.alert('Error', data.error || 'Failed to fetch token information')
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to connect to backend')
    } finally {
      setLoading(false)
    }
  }

  const handleConnectWallet = async () => {
    await connectWallet()
    const wallet = connectedWallet()
    if (wallet) {
      navigation.navigate('TokenIntelligence', { address: wallet.address })
    }
  }

  return (
    <ScrollView style={scannerStyles.container} contentContainerStyle={scannerStyles.content}>
      <View style={scannerStyles.section}>
        <Text style={scannerStyles.title}>TokenLensScout</Text>
        <Text style={scannerStyles.subtitle}>Token Scanner & Intelligence Dashboard</Text>
      </View>

      {/* Wallet Connection Section */}
      <View style={scannerStyles.card}>
        <Text style={scannerStyles.sectionTitle}>Wallet Connection</Text>
        {connectedWallet() ? (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={scannerStyles.walletAddress}>
              {connectedWallet().address?.slice(0, 6) + '...' + connectedWallet().address?.slice(-4)}
            </Text>
            <TouchableOpacity onPress={handleConnectWallet} style={scannerStyles.walletButton}>
              <Text style={scannerStyles.walletButtonText}>Manage</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity onPress={handleConnectWallet} style={scannerStyles.connectButton}>
            <Text style={scannerStyles.connectButtonText}>Connect Wallet</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Token Address Input Section */}
      <View style={scannerStyles.card}>
        <Text style={scannerStyles.sectionTitle}>Token Address</Text>
        <TextInput
          placeholder="Enter Solana token mint address..."
          value={address}
          onChangeText={setAddress}
          style={scannerStyles.textInput}
          autoCapitalize="none"
          returnKeyType="search"
          onSubmitEditing={handleSearch}
        />
        <TouchableOpacity onPress={handleScan} style={scannerStyles.scanButton}>
          <Text style={scannerStyles.scanButtonText}>Scan QR</Text>
        </TouchableOpacity>
      </View>

      {/* Token Info Section */}
      {tokenInfo && tokenInfo.name && 'symbol' in tokenInfo && (
        <View style={scannerStyles.card}>
          <Text style={scannerStyles.cardTitle}>{tokenInfo.name}</Text>
          <Text style={scannerStyles.cardSubtitle}>{tokenInfo.symbol}</Text>
          <View style={scannerStyles.priceRow}>
            <Text style={scannerStyles.priceLabel}>Price:</Text>
            <Text style={scannerStyles.priceValue}>
              {tokenInfo.price ? `$${tokenInfo.price.toFixed(4)}` : 'Loading...'}
            </Text>
          </View>
          {tokenInfo.market_cap && (
            <View style={scannerStyles.priceRow}>
              <Text style={scannerStyles.priceLabel}>Market Cap:</Text>
              <Text style={scannerStyles.priceValue}>
                {typeof tokenInfo.market_cap === 'number'
                  ? tokenInfo.market_cap.toLocaleString()
                  : 'N/A'}
              </Text>
            </View>
          )}
          {tokenInfo.volume_24h && (
            <View style={scannerStyles.priceRow}>
              <Text style={scannerStyles.priceLabel}>24h Volume:</Text>
              <Text style={scannerStyles.priceValue}>
                {typeof tokenInfo.volume_24h === 'number'
                  ? tokenInfo.volume_24h.toLocaleString()
                  : 'N/A'}
              </Text>
            </View>
          )}
          <Text style={scannerStyles.cardSubtitle}>
            Last updated:{' '}
            {tokenInfo.last_updated_at && new Date(tokenInfo.last_updated_at * 1000).toLocaleTimeString()}
          </Text>
        </View>
      )}

      {loading && (
        <ActivityIndicator size="large" color="#208AEF" style={scannerStyles.loader} />
      )}
    </ScrollView>
  )
}

const scannerStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 600,
    marginBottom: 10,
  },
  subtitle: {
    color: '#6B7280',
    fontSize: 14,
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 500,
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#F9FAFB',
    borderColor: '#D1D5DB',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 14,
    fontSize: 14,
    marginBottom: 8,
  },
  scanButton: {
    backgroundColor: '#208AEF',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  scanButtonText: { color: 'white', fontWeight: 500, fontSize: 13 },
  connectButton: {
    backgroundColor: '#10B981',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  connectButtonText: { color: 'white', fontWeight: 500, fontSize: 14 },
  walletAddress: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    marginRight: 8,
  },
  walletButton: {
    backgroundColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  walletButtonText: { color: '#374151', fontWeight: 500, fontSize: 12 },
  loader: { marginVertical: 20 },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  priceLabel: { fontSize: 14, color: '#555555' },
  priceValue: { fontSize: 14, fontWeight: 500, color: '#111827' },
  cardTitle: {
    fontSize: 18,
    fontWeight: 600,
    marginBottom: 4,
  },
  cardSubtitle: {
    color: '#6B7280',
    fontSize: 12,
    marginBottom: 8,
  },
})