"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { toast } from "sonner";

const GRAPHQL_ENDPOINT = "https://indexer.testnet.movementnetwork.xyz/v1/graphql";
const COLLECTION_ID = "0x0cbb5967b5e06c67de021ef1100825a7441b1298bad00b2df6f61278bcac4ff7";

interface PokemonNFT {
  description: string;
  token_uri: string;
  token_name: string;
  collection_id: string;
}

interface PokemonData {
  name: string;
  description: string;
  image: string;
  attributes?: Array<{
    trait_type: string;
    value: string;
  }>;
  properties?: {
    collection: string;
    creator: string;
  };
}

interface PokemonCollectionProps {
  refreshTrigger?: number;
}

export function PokemonCollection({ refreshTrigger }: PokemonCollectionProps) {
  const { account } = useWallet();
  const [nfts, setNfts] = useState<PokemonNFT[]>([]);
  const [pokemonData, setPokemonData] = useState<Record<string, PokemonData>>({});
  const [isLoading, setIsLoading] = useState(false);

  const fetchPokemonCollection = async () => {
    if (!account?.address) return;

    setIsLoading(true);
    try {
      const query = `
        query MyQuery {
          current_token_datas_v2(
            where: {
              current_token_ownerships: {
                owner_address: {_eq: "${account.address}"}
              }, 
              collection_id: {_eq: "${COLLECTION_ID}"}
            }
          ) {
            description
            token_uri
            token_name
            collection_id
          }
        }
      `;

      console.log("Fetching Pokemon collection for:", account.address);
      console.log("GraphQL Query:", query);

      const response = await fetch(GRAPHQL_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      });

      if (!response.ok) {
        throw new Error(`GraphQL request failed: ${response.statusText}`);
      }

      const result = await response.json();
      console.log("=== GraphQL Response ===");
      console.log("Full result:", JSON.stringify(result, null, 2));

      if (result.errors) {
        console.error("GraphQL Errors:", result.errors);
        throw new Error(result.errors[0]?.message || "GraphQL query failed");
      }

      const nftData = result.data?.current_token_datas_v2 || [];
      console.log("=== NFT Data ===");
      console.log("NFT array length:", nftData.length);
      console.log("NFT data:", JSON.stringify(nftData, null, 2));
      
      setNfts(nftData);

      // Fetch Pokemon metadata for each NFT
      const pokemonDataMap: Record<string, PokemonData> = {};
      console.log("=== Fetching Pokemon Metadata ===");
      
      for (const nft of nftData) {
        console.log(`Processing NFT: ${nft.token_name}`);
        console.log(`Token URI: ${nft.token_uri}`);
        
        try {
          if (nft.token_uri && nft.token_uri.includes('pokenftapi.vercel.app')) {
            console.log(`Fetching from: ${nft.token_uri}`);
            const response = await fetch(nft.token_uri);
            if (response.ok) {
              const data = await response.json();
              console.log(`Pokemon data for ${nft.token_uri}:`, JSON.stringify(data, null, 2));
              console.log(`Storing with key: "${nft.token_uri}"`);
              console.log(`Image URL: ${data.image}`);
              pokemonDataMap[nft.token_uri] = data;
            } else {
              console.warn(`Failed to fetch Pokemon data: ${response.status} ${response.statusText}`);
            }
          } else {
            console.log(`Skipping non-pokenftapi URI: ${nft.token_uri}`);
          }
        } catch (error) {
          console.error(`Failed to fetch Pokemon data for ${nft.token_name}:`, error);
        }
      }
      
      console.log("=== Final Pokemon Data Map ===");
      console.log(JSON.stringify(pokemonDataMap, null, 2));
      setPokemonData(pokemonDataMap);

      toast.success(`Found ${nftData.length} Pokemon NFT${nftData.length === 1 ? '' : 's'} in your collection!`);
    } catch (error) {
      console.error("Error fetching Pokemon collection:", error);
      toast.error("Failed to fetch your Pokemon collection");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (account?.address) {
      fetchPokemonCollection();
    }
  }, [account?.address]);

  // Refresh when refreshTrigger changes
  useEffect(() => {
    if (refreshTrigger && account?.address) {
      console.log("Auto-refreshing collection due to successful mint");
      fetchPokemonCollection();
    }
  }, [refreshTrigger, account?.address]);

  if (!account) {
    return (
      <Card className="w-full max-w-4xl">
        <CardHeader>
          <CardTitle>Your Pokemon Collection</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground">
            Connect your wallet to view your Pokemon NFT collection
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Your Pokemon Collection</CardTitle>
        <Button 
          onClick={fetchPokemonCollection} 
          disabled={isLoading}
          variant="outline"
          size="sm"
        >
          {isLoading ? "Refreshing..." : "Refresh"}
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Loading your Pokemon collection...</p>
          </div>
        ) : nfts.length === 0 ? (
          <div className="text-center py-8 space-y-2">
            <p className="text-muted-foreground">No Pokemon NFTs found in your collection yet.</p>
            <p className="text-sm text-muted-foreground">Mint your first Pokemon NFT to get started!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {nfts.map((nft, index) => {
              console.log("=== Rendering NFT ===");
              console.log("Index:", index);
              console.log("NFT:", JSON.stringify(nft, null, 2));
              console.log("Token name:", nft.token_name);
              console.log("Token URI:", nft.token_uri);
              console.log("Description:", nft.description);
              
              const pokemon = pokemonData[nft.token_uri];
              console.log("=== Lookup Debug ===");
              console.log("Looking up Pokemon data for key:", `"${nft.token_uri}"`);
              console.log("Available keys in pokemonData:", Object.keys(pokemonData));
              console.log("Key exists:", pokemonData.hasOwnProperty(nft.token_uri));
              console.log("Pokemon data found:", JSON.stringify(pokemon, null, 2));
              console.log("Pokemon image URL:", pokemon?.image);
              console.log("Pokemon name:", pokemon?.name);
              
              return (
                <div
                  key={index}
                  className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="text-center space-y-3">
                    {pokemon?.image ? (
                      <img
                        src={pokemon.image}
                        alt={pokemon.name || nft.token_name}
                        className="w-24 h-24 mx-auto object-contain"
                      />
                    ) : (
                      <div className="w-24 h-24 mx-auto bg-secondary rounded flex items-center justify-center">
                        <span className="text-2xl">🎲</span>
                      </div>
                    )}
                    
                    <div>
                      <h3 className="font-semibold text-sm">
                        {pokemon?.name || nft.token_name || 'Unknown Pokemon'}
                      </h3>
                      {pokemon?.attributes && Array.isArray(pokemon.attributes) && (
                        <div className="text-xs text-muted-foreground mt-1">
                          {pokemon.attributes.map((attr, idx) => (
                            <span key={idx} className="inline-block mr-2">
                              {attr.trait_type}: {attr.value}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="text-xs text-muted-foreground space-y-1">
                      <p className="truncate">
                        <strong>Description:</strong> {pokemon?.description ? pokemon.description.slice(0, 40) + '...' : nft.description || 'No description'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="text-xs text-muted-foreground mt-6 pt-4 border-t">
          <p><strong>Collection ID:</strong> {COLLECTION_ID}</p>
          <p><strong>Owner:</strong> {String(account?.address) || 'Unknown'}</p>
          <p><strong>Total NFTs:</strong> {nfts?.length || 0}</p>
        </div>
      </CardContent>
    </Card>
  );
}