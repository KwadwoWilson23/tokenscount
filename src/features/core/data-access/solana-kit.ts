import * as React from 'react'
import { useMobileWallet } from '@wallet-ui/react-native-kit'

export function useSolanaKit() {
  const wallet = useMobileWallet()
  const { account, connect, disconnect } = wallet

  return React.useMemo(() => ({
    connectedWallet: () => account ? { address: account.address } : null,
    connectWallet: async () => {
      try {
        await connect()
      } catch (error) {
        console.error('Wallet connection failed:', error)
      }
    },
    disconnect: () => {
      disconnect()
    },
  }), [])
}