"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/header";
import { PokemonMintForm } from "@/components/pokemon-mint-form";
import { PokemonCollection } from "@/components/pokemon-collection";
import { WalletSelectionModal } from "@/components/wallet-selection-modal";
import { useWallet } from "@aptos-labs/wallet-adapter-react";

export default function Home() {
  const { 
    account, 
    connected
  } = useWallet();
  
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleMintSuccess = () => {
    // Trigger collection refresh by incrementing the counter
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className={`flex-1 container mx-auto px-4 ${connected ? "py-8" : "flex items-center justify-center"}`}>
        {connected && account?.address ? (
          <div className="space-y-8">
            <div className="flex justify-center">
              <PokemonMintForm onMintSuccess={handleMintSuccess} />
            </div>
            <div className="flex justify-center">
              <PokemonCollection refreshTrigger={refreshTrigger} />
            </div>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto text-center space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                Pokemon NFT Minter
              </h1>
              <p className="text-xl text-muted-foreground">
                Connect your wallet to mint Pokemon NFTs on Movement Network
              </p>
            </div>

            <WalletSelectionModal>
              <Button size="lg" className="text-lg px-8 py-6">
                Connect Wallet
              </Button>
            </WalletSelectionModal>
          </div>
        )}
      </main>

      <footer className="border-t border-border mt-auto">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>Pokemon NFT Minter on Movement Network</p>
        </div>
      </footer>
    </div>
  );
}
