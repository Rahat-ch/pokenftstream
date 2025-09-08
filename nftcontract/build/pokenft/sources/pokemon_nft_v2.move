module testnft::pokemon_nft_v2 {
    use aptos_framework::object::{Self, Object, ExtendRef};
    use aptos_token_objects::aptos_token::{Self, AptosToken};
    use std::string::{Self, String};

    const COLLECTION_NAME: vector<u8> = b"Pokemon Collection";

    struct PokemonCollectionCreator has key {    
        extend_ref: ExtendRef
    }

    fun init_module(creator_signer: &signer) {
        let creator_constructor_ref = &object::create_object(@testnft);
        let extend_ref = object::generate_extend_ref(creator_constructor_ref);
        move_to(creator_signer, PokemonCollectionCreator { extend_ref });
        let creator_signer = &object::generate_signer(creator_constructor_ref);
        
        aptos_token::create_collection(
            creator_signer,
            string::utf8(b"Pokemon NFT Collection"),
            1000,
            string::utf8(COLLECTION_NAME),
            string::utf8(b"https://pokenftapi.vercel.app/"),
            true,
            true,
            true,
            true,
            true,
            true,
            true,
            true,
            true,
            0, 100,
        );
    }
    
    // Mint a new Pokemon NFT
    fun create_pokemon(owner: address, pokemon_name: String, token_uri: String): Object<AptosToken> acquires PokemonCollectionCreator {
        let creator_extend_ref = &borrow_global<PokemonCollectionCreator>(@testnft).extend_ref;
        let creator = &object::generate_signer_for_extending(creator_extend_ref);
        let pokemon_token = aptos_token::mint_token_object(
            creator,
            string::utf8(COLLECTION_NAME),
            pokemon_name,
            string::utf8(b"This is a pokemon NFT"),
            token_uri,
            vector[],
            vector[],
            vector[],
        );
        object::transfer(creator, pokemon_token, owner);
        pokemon_token
    }

    // Public function to mint Pokemon (calls internal create_pokemon)
    public entry fun mint_pokemon(owner: address, pokemon_name: String, token_uri: String) acquires PokemonCollectionCreator {
        create_pokemon(owner, pokemon_name, token_uri);
    }
}