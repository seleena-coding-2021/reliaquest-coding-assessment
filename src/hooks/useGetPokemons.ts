import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';

// interfaces:
// added 'types' and 'sprite' fields to the Pokemon interface
// so components can access image and type data from the API
export interface Pokemon {
  id: string;
  name: string;
  types?: string[];
  sprite?: string;
}

// extended PokemonDetail with additional fields
export interface PokemonDetail extends Pokemon {
  height?: number;
  weight?: number;
  captureRate?: number;
  stats?: { name: string; value: number }[];
}

export const GET_POKEMONS = gql`
  query GetPokemons($search: String) {
    pokemon(
      limit: 151
      order_by: { id: asc }
      where: {
        pokemonspecy: {
          pokemonspeciesnames: { language: { name: { _eq: "en" } }, name: { _regex: $search } }
        }
      }
    ) {
      id
      pokemonspecy {
        pokemonspeciesnames(where: { language: { name: { _eq: "en" } } }) {
          name
        }
      }
      # Fetch the official artwork sprite using the path shorthand
      pokemonsprites {
        sprites(path: "other.official-artwork.front_default")
      }
      # Fetch type names filtered to English only
      pokemontypes {
        type {
          typenames(where: { language: { name: { _eq: "en" } } }) {
            name
          }
        }
      }
    }
  }
`;

// Changed $id type from String! to Int! to match the API's expected type
// Passing a String was causing a validation-failed error from the GraphQL API
export const GET_POKEMON_DETAILS = gql`
  query GetPokemonDetails($id: Int!) {
    pokemon(where: { id: { _eq: $id } }) {
      id
      pokemonspecy {
        pokemonspeciesnames(where: { language: { name: { _eq: "en" } } }) {
          name
        }
        capture_rate
      }
      pokemonsprites {
        sprites(path: "other.official-artwork.front_default")
      }
      pokemontypes {
        type {
          typenames(where: { language: { name: { _eq: "en" } } }) {
            name
          }
        }
      }
      weight
      height
      pokemonstats {
        base_stat
        stat {
          name
        }
      }
    }
  }
`;

export const useGetPokemons = (): {
  data: Pokemon[];
  loading: boolean;
  // fixed invalid type reference -- ReturnType<typeof useQuery> correctly
  // extracts the error type from Apollo's useQuery return value
  error: ReturnType<typeof useQuery>['error'];
} => {
  const { data, loading, error } = useQuery<{ pokemon: any[] }>(GET_POKEMONS, {
    variables: { search: '' },
  });

  return {
    data:
      data?.pokemon?.map(
        (p): Pokemon => ({
          id: p.id,
          name: p.pokemonspecy.pokemonspeciesnames?.[0]?.name ?? 'Unknown',
          // The query already uses path: so sprites returns the URL string directly
          sprite: p.pokemonsprites?.[0]?.sprites ?? undefined,
          // Added types mapping -- filter(Boolean) removes any undefined type names
          types:
            p.pokemontypes
              ?.map((t: any) => t.type.typenames?.[0]?.name as string)
              .filter(Boolean) ?? [],
        }),
      ) ?? [],
    loading,
    error,
  };
};
