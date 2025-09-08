"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { Aptos, AptosConfig, Network } from "@aptos-labs/ts-sdk";
import { toast } from "sonner";

const CONTRACT_ADDRESS = "0x4ccc6ebb51469ab613df4d7dc35b5e155e9f9068d08070e04e66806465ac67f8";
const MODULE_NAME = "pokemon_nft_v2";

// First 151 Pokemon names (Gen 1)
const POKEMON_NAMES = [
  "bulbasaur", "ivysaur", "venusaur", "charmander", "charmeleon", "charizard", "squirtle", "wartortle", "blastoise", "caterpie",
  "metapod", "butterfree", "weedle", "kakuna", "beedrill", "pidgey", "pidgeotto", "pidgeot", "rattata", "raticate",
  "spearow", "fearow", "ekans", "arbok", "pikachu", "raichu", "sandshrew", "sandslash", "nidoran-f", "nidorina",
  "nidoqueen", "nidoran-m", "nidorino", "nidoking", "clefairy", "clefable", "vulpix", "ninetales", "jigglypuff", "wigglytuff",
  "zubat", "golbat", "oddish", "gloom", "vileplume", "paras", "parasect", "venonat", "venomoth", "diglett",
  "dugtrio", "meowth", "persian", "psyduck", "golduck", "mankey", "primeape", "growlithe", "arcanine", "poliwag",
  "poliwhirl", "poliwrath", "abra", "kadabra", "alakazam", "machop", "machoke", "machamp", "bellsprout", "weepinbell",
  "victreebel", "tentacool", "tentacruel", "geodude", "graveler", "golem", "ponyta", "rapidash", "slowpoke", "slowbro",
  "magnemite", "magneton", "farfetchd", "doduo", "dodrio", "seel", "dewgong", "grimer", "muk", "shellder",
  "cloyster", "gastly", "haunter", "gengar", "onix", "drowzee", "hypno", "krabby", "kingler", "voltorb",
  "electrode", "exeggcute", "exeggutor", "cubone", "marowak", "hitmonlee", "hitmonchan", "lickitung", "koffing", "weezing",
  "rhyhorn", "rhydon", "chansey", "tangela", "kangaskhan", "horsea", "seadra", "goldeen", "seaking", "staryu",
  "starmie", "mr-mime", "scyther", "jynx", "electabuzz", "magmar", "pinsir", "tauros", "magikarp", "gyarados",
  "lapras", "ditto", "eevee", "vaporeon", "jolteon", "flareon", "porygon", "omanyte", "omastar", "kabuto",
  "kabutops", "aerodactyl", "snorlax", "articuno", "zapdos", "moltres", "dratini", "dragonair", "dragonite", "mewtwo", "mew"
];

interface PokemonMintFormProps {
  onMintSuccess?: () => void;
}

export function PokemonMintForm({ onMintSuccess }: PokemonMintFormProps) {
  const { account, signAndSubmitTransaction, network } = useWallet();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPokemon, setSelectedPokemon] = useState<{name: string, data: any} | null>(null);

  // Create Aptos client for testnet
  const getAptosClient = () => {
    const config = new AptosConfig({ 
      network: Network.TESTNET,
      fullnode: "https://full.testnet.movementinfra.xyz/v1"
    });
    return new Aptos(config);
  };

  const getExplorerUrl = (txHash: string) => {
    return `https://explorer.movementnetwork.xyz/txn/${txHash}?network=testnet`;
  };

  // Get random Pokemon data from API
  const getRandomPokemon = async () => {
    const randomName = POKEMON_NAMES[Math.floor(Math.random() * POKEMON_NAMES.length)];
    
    try {
      const response = await fetch(`https://pokenftapi.vercel.app/api/pokemon/${randomName}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch Pokemon data: ${response.statusText}`);
      }
      const data = await response.json();
      return { name: randomName, data };
    } catch (error) {
      console.error("Error fetching Pokemon:", error);
      throw error;
    }
  };

  const handleMintRandomPokemon = async () => {
    if (!account) {
      toast.error("Please connect your wallet first");
      return;
    }

    setIsLoading(true);
    const loadingToast = toast.loading("Selecting random Pokemon...");

    try {
      // Get random Pokemon data
      const pokemon = await getRandomPokemon();
      setSelectedPokemon(pokemon);
      
      const pokemonName = pokemon.data.name || pokemon.name;
      const tokenUri = `https://pokenftapi.vercel.app/api/pokemon/${pokemon.name}`;

      // Log the transaction details for debugging
      console.log("=== Mint Transaction Debug Info ===");
      console.log("Contract Address:", CONTRACT_ADDRESS);
      console.log("Module Name:", MODULE_NAME);
      console.log("Function:", `${CONTRACT_ADDRESS}::${MODULE_NAME}::mint_pokemon`);
      console.log("Sender:", account.address);
      console.log("Arguments:");
      console.log("  - Owner (recipient):", account.address);
      console.log("  - Pokemon Name:", pokemonName);
      console.log("  - Token URI:", tokenUri);
      console.log("Network:", network);
      console.log("Pokemon Data:", pokemon.data);
      console.log("===================================");

      toast.loading(`Minting ${pokemonName}... Waiting for wallet approval`, {
        id: loadingToast,
      });

      // Call the mint_pokemon function
      const transactionData = {
        sender: account.address,
        data: {
          function: `${CONTRACT_ADDRESS}::${MODULE_NAME}::mint_pokemon`,
          functionArguments: [
            account.address,  // owner address (mint to self)
            pokemonName,      // pokemon name
            tokenUri          // token URI (API endpoint)
          ],
        },
      };

      console.log("Transaction payload:", JSON.stringify(transactionData, null, 2));

      const response = await signAndSubmitTransaction(transactionData);

      console.log("Transaction response:", response);
      console.log("Transaction hash:", response.hash);

      toast.loading("Transaction submitted. Waiting for confirmation...", {
        id: loadingToast,
      });

      // Wait for transaction confirmation
      const aptos = getAptosClient();
      try {
        await aptos.waitForTransaction({ transactionHash: response.hash });
        
        console.log("Transaction confirmed successfully!");
        
        toast.success(
          <div className="flex flex-col gap-2">
            <p>🎉 {pokemonName} NFT minted successfully!</p>
            <a
              href={getExplorerUrl(response.hash)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs underline hover:no-underline"
            >
              View on Explorer →
            </a>
          </div>,
          {
            id: loadingToast,
            duration: 10000,
          }
        );

        // Trigger collection refresh
        if (onMintSuccess) {
          console.log("Triggering collection refresh...");
          onMintSuccess();
        }

      } catch (waitError) {
        console.error("Transaction wait error:", waitError);
        toast.warning("Transaction submitted but confirmation timed out", {
          id: loadingToast,
          description: "Check the explorer for status",
          action: {
            label: "View",
            onClick: () => window.open(getExplorerUrl(response.hash), "_blank"),
          },
        });
      }
    } catch (err: any) {
      console.error("Transaction error:", err);
      console.error("Error details:", {
        message: err.message,
        code: err.code,
        data: err.data,
        stack: err.stack
      });
      
      const errorMessage = err.message || "Failed to mint Pokemon NFT";
      toast.error(errorMessage, {
        id: loadingToast,
        description: "Check console for details"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="text-center">
        <CardTitle>Random Pokemon NFT Minter</CardTitle>
        <CardDescription>
          Mint a random Pokemon NFT from Generation 1 (151 Pokemon) on Movement Testnet
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {selectedPokemon && (
          <div className="text-center space-y-4">
            <div className="border rounded-lg p-6 bg-secondary/20">
              {selectedPokemon.data.sprites?.front_default && (
                <img 
                  src={selectedPokemon.data.sprites.front_default} 
                  alt={selectedPokemon.data.name} 
                  className="w-32 h-32 mx-auto"
                />
              )}
              <h3 className="text-xl font-bold capitalize mt-4">
                {selectedPokemon.data.name}
              </h3>
              {selectedPokemon.data.types && (
                <p className="text-sm text-muted-foreground">
                  Type: {selectedPokemon.data.types.map((t: any) => t.type.name).join(", ")}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="text-center space-y-4">
          <Button 
            onClick={handleMintRandomPokemon}
            disabled={isLoading || !account}
            className="w-full"
            size="lg"
          >
            {isLoading ? "Minting Random Pokemon..." : "🎲 Mint Random Pokemon NFT"}
          </Button>

          {!account && (
            <p className="text-sm text-muted-foreground">
              Please connect your wallet to mint NFTs
            </p>
          )}

          <div className="text-xs text-muted-foreground space-y-1 pt-4 border-t">
            <p><strong>Contract:</strong> {CONTRACT_ADDRESS.slice(0, 6)}...{CONTRACT_ADDRESS.slice(-4)}</p>
            <p><strong>Network:</strong> Movement Testnet</p>
            <p><strong>Collection:</strong> Pokemon Collection</p>
            <p><strong>Generation:</strong> 1 (Original 151 Pokemon)</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}