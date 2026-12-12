import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.44.0"

// Enable CORS
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

// CoinGecko API base URL
const COINGECKO_BASE = "https://api.coingecko.com/api/v3"

// Rate limiting in-memory (simple in-process cache)
const cache: Record<string, { data: any; timestamp: number }> = {}
const CACHE_TTL = 60 * 1000 // 1 minute

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    })
  }

  try {
    const url = new URL(req.url)

    // Parse the path to determine which endpoint to call
    // Expected: /token-price?address=<mint_address>
    const searchParams = new URLSearchParams(url.searchParams)
    const address = searchParams.get("address")

    if (!address) {
      return new Response(
        JSON.stringify({ error: "address parameter required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      )
    }

    // Transform Solana mint address to CoinGecko compatible format
    // Solana mints are typically base58, we'll use them as-is for lookup
    // CoinGecko supports searching by symbol or address for some tokens

    // Build the CoinGecko API request
    // We'll use the simple/price endpoint with solana network
    const coinId = address.includes("So11111111111111111111111111111111111111112")
      ? "solana"
      : address

    const coingeckoUrl = `${COINGECKO_BASE}/simple/price?ids=${coinId}&vs_currencies=usd&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true`

    const response = await fetch(coingeckoUrl, {
      method: "GET",
      headers: {
        "Accept": "application/json",
      },
    })

    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: "Failed to fetch from CoinGecko" }),
        {
          status: response.status,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      )
    }

    const data = await response.json()

    return new Response(
      JSON.stringify({
        price: data[coinId]?.usd,
        market_cap: data[coinId]?.usd_market_cap,
        volume_24h: data[coinId]?.usd_24h_vol,
        price_change_24h: data[coinId]?.usd_24h_change,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    )
  } catch (error) {
    console.error("Edge function error:", error)
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    )
  }
})