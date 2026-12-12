# TokenLensScout

TokenLensScout is a native Solana Android application for the [CoinGecko × Solana Mobile Long Tail Hackathon 2026](https://solana.com/hackathon). It provides token scanning, intelligence dashboard, AI risk explanation, and smart watchlist features for the Solana ecosystem.

## Technologies

- [@solana/kit](https://www.solanakit.com/)
- [@wallet-ui/react-native-kit](https://wallet-ui.dev/)
- [Expo](https://expo.dev)
- [HeroUI Native](https://heroui.com/docs/native)
- [Uniwind](https://uniwind.dev/) (Tailwind CSS for React Native)
- [CoinGecko API](https://www.coingecko.com/en/api) (via secure backend proxy)

## Screens

- **Token Scanner**: QR code + manual address input for Solana token addresses
- **Token Intelligence Dashboard**: Token details, price charts, and metadata from CoinGecko
- **AI Risk Explainer**: AI-powered risk analysis for token investments
- **Smart Watchlist**: Manage and track your favorite tokens

## Included wallet flows

- Connect and disconnect a mobile wallet (Phantom-compatible)
- Read the connected account balance and recent activity
- Show the connected wallet's `.skr` domain and "Seeker verified" badge
- Sign messages and transactions
- Token scanning and metadata lookup

## Brand Identity

- **Primary colors**: White + Ash + Bright Modern Blue (#2878FF)
- **Accent**: Black for contrast
- **Retired**: Green palette fully retired

## CoinGecko API Usage

All CoinGecko API calls go through a secure backend proxy (Supabase Edge Functions).
No API secrets are shipped in the APK. The proxy handles rate limiting and caching.

## Get started

1. Install dependencies.

   ```bash
   npm install
   ```

2. Set up environment variables.

   ```bash
   cp .env.example .env
   # Edit .env with your Supabase Edge Function URL
   ```

3. Build and run the Android development client.

   ```bash
   npm run android
   ```

This template depends on native modules and `expo-dev-client`, so use a development build instead of Expo Go.

You can start developing by editing the files inside the `src` directory. Expo Router routes live in `src/app`, and
feature code lives in `src/features`.

## Wallet and network notes

- Devnet and Testnet have default RPC URLs. Localhost and Mainnet are disabled until you add an RPC URL in
  Settings > Cluster.
- The `.skr` domain and Seeker Genesis Token lookups always read from mainnet through the public
  `https://api.mainnet-beta.solana.com` RPC, whichever cluster is selected.
- The app asks the selected mobile wallet to approve connection, message signing, sign-in, transaction signing, and
  transaction submission requests.
- The sign-and-send demo creates a Memo Program transaction with the text entered in the app. It checks the wallet
  balance for the estimated fee before submitting.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Solana documentation](https://solana.com/docs): Learn how to build on Solana.
- [Solana Kit documentation](https://www.solanakit.com/): Learn how to use the JavaScript SDK for Solana.
- [Uniwind documentation](https://uniwind.dev/): Learn how to style your app with Tailwind CSS.
- [Wallet UI documentation](https://wallet-ui.dev/): Learn how to build wallet-enabled Solana apps on web and mobile.
