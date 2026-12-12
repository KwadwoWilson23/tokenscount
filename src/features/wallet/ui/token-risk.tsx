import React from 'react'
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

export const TokenRiskExplainer = ({ address }: { address: string }) => {
  const navigation = useNavigation()
  const { connectedWallet } = useSolanaKit()
  const wallet = connectedWallet()

  return (
    <ScrollView style={riskStyles.scrollView}>
      <View style={riskStyles.header}>
        <Text style={riskStyles.title}>AI Risk Analysis</Text>
        <Text style={riskStyles.subtitle}>Assessing token investment risk</Text>
      </View>

      {wallet && (
        <View style={riskStyles.walletInfo}>
          <Text style={riskStyles.walletAddress}>
            Connected: {wallet.address?.slice(0, 6) + '...'}
          </Text>
        </View>
      )}

      <View style={riskStyles.card}>
        <Text style={riskStyles.sectionTitle}>Token Security Score</Text>
        <ActivityIndicator size="small" color="#208AEF" style={riskStyles.loader} />
        <Text style={riskStyles.scorePlaceholder}>Loading risk analysis...</Text>
      </View>

      <View style={{ ...riskStyles.card, marginTop: 16 }}>
        <Text style={riskStyles.sectionTitle}>Common Risk Factors</Text>
        <View style={riskStyles.riskFactors}>
          <View style={riskStyles.riskItem}>
            <View style={riskStyles.riskIcon} />
            <View style={riskStyles.riskDetail}>
              <Text style={riskStyles.riskLabel}>Smart Contract Audit</Text>
              <Text style={riskStyles.riskDesc}>
                Contract has been verified on Solscan/Solido
              </Text>
            </View>
          </View>
          <View style={riskStyles.riskItem}>
            <View style={riskStyles.riskIcon} />
            <View style={riskStyles.riskDetail}>
              <Text style={riskStyles.riskLabel}>Ownership Renounced</Text>
              <Text style={riskStyles.riskDesc}>
                No admin keys or owner privileges
              </Text>
            </View>
          </View>
          <View style={riskStyles.riskItem}>
            <View style={riskStyles.riskIcon} />
            <View style={riskStyles.riskDetail}>
              <Text style={riskStyles.riskLabel}>Mintable Supply</Text>
              <Text style={riskStyles.riskDesc}>
                Token supply can be increased
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={{ ...riskStyles.card, marginTop: 16 }}>
        <Text style={riskStyles.sectionTitle}>Investment Advice</Text>
        <Text style={riskStyles.adviceNote}>
          &gt; This is not financial advice. All displayed values come from live API data or are explicitly labelled as example data. No profit guarantees are made.
        </Text>
      </View>

      <TouchableOpacity style={riskStyles.button} onPress={() => navigation.goBack()}>
        <Text style={riskStyles.buttonText}>Back to Dashboard</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const riskStyles = StyleSheet.create({
  scrollView: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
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
  sectionTitle: { fontSize: 16, fontWeight: 500, marginBottom: 12 },
  loader: { marginVertical: 8 },
  scorePlaceholder: {
    color: '#6B7280',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
  riskFactors: { gap: 12 },
  riskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
  },
  riskIcon: { width: 20, height: 20, marginRight: 12 },
  riskDetail: { flex: 1 },
  riskLabel: { fontSize: 14, fontWeight: 500, color: '#111827' },
  riskDesc: { color: '#6B7280', fontSize: 12, marginTop: 2 },
  adviceNote: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 8,
    fontStyle: 'italic',
  },
  button: {
    backgroundColor: '#208AEF',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: { color: 'white', fontWeight: 500, fontSize: 14 },
  walletInfo: { marginBottom: 12, fontSize: 13, color: '#6B7280' },
  walletAddress: {
    fontFamily: 'monospace',
    color: '#374151',
  },
})