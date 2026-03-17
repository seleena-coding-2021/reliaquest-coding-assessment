// Added useState for search, useNavigate for routing to detail dialog
import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { tss } from '../tss';
import { useGetPokemons } from 'src/hooks/useGetPokemons';

export const PokemonListPage = () => {
  const { classes } = useStyles();
  const navigate = useNavigate();

  // Added search state to drive client-side filtering
  const [search, setSearch] = useState('');

  // Destructured loading and error in addition to data for state handling
  const { data, loading, error } = useGetPokemons();

  // Client-side filtering - case insensitive search against Pokemon name
  const filtered = data.filter((p) => (p.name ?? '').toLowerCase().includes(search.toLowerCase()));

  return (
    <div className={classes.root}>
      {/* Added search input - onChange updates search state to re-filter the list */}
      <input
        className={classes.search}
        placeholder="Search Pokémon..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-label="Search Pokémon"
      />

      {/* Loading State: shown while GraphQL query is in flight */}
      {loading && <div className={classes.status}>Loading Pokémon...</div>}
      {/* Error State: shown if the GraphQL query fails */}
      {error && <div className={classes.status}>Something went wrong. Please try again.</div>}
      {/* Empty State: shown when search has no matching results */}
      {!loading && !error && filtered.length === 0 && (
        <div className={classes.status}>No Pokémon found for &quot;{search}&quot;.</div>
      )}

      {/* List - only rendered when not loading and no error */}
      {!loading && !error && (
        <ul className={classes.list}>
          {filtered.map((pokemon) => (
            // Wrapped li content in a button to satisy accessibility rules
            // interactive event handler must be on interactive elements
            <li key={pokemon.id}>
              <button
                className={classes.card}
                onClick={() => navigate(`/list/pokemon/${pokemon.id}`)}
                type="button"
              >
                {/* Show sprite image if available, otherwise show a placeholder */}
                {pokemon.sprite ? (
                  <img className={classes.image} src={pokemon.sprite} alt={pokemon.name} />
                ) : (
                  <div className={classes.imagePlaceholder} />
                )}
                {/* Display Pokemon number, name, and type badges */}
                <div className={classes.number}>#{pokemon.id}</div>
                <div className={classes.name}>{pokemon.name}</div>
                <div className={classes.types}>
                  {pokemon.types?.map((type) => (
                    <span key={type} className={classes.typeBadge}>
                      {type}
                    </span>
                  ))}
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Outlet renders the nested /list/pokemon/:id route (PokemonDetailDialog)
          on top of this page without unmounting the list */}
      <Outlet />
    </div>
  );
};

const useStyles = tss.create(({ theme }: { theme: any }) => ({
  root: {
    color: theme.color.text.primary,
    padding: 24,
  },
  // Styled search input to match the app's dark theme
  search: {
    width: '100%',
    padding: '10px 14px',
    fontSize: 16,
    marginBottom: 24,
    boxSizing: 'border-box',
    borderRadius: 8,
    border: '1px solid rgba(255,255,255,0.2)',
    background: 'rgba(255,255,255,0.08)',
    color: theme.color.text.primary,
    outline: 'none',
    '&::placeholder': {
      color: 'rgba(255,255,255,0.4)',
    },
    '&:focus': {
      border: '1px solid rgba(255,255,255,0.5)',
    },
  },
  status: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
    opacity: 0.7,
  },
  // Changed from div to ul/li layout for semantic HTML
  list: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 16,
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  // Added hover effect with transform and box-shadow transition
  // Added color/font inherit to reset default button styles
  card: {
    width: 160,
    padding: 16,
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: 12,
    textAlign: 'center',
    cursor: 'pointer',
    background: 'rgba(255,255,255,0.05)',
    color: 'inherit',
    font: 'inherit',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    '&:hover': {
      transform: 'translateY(-4px)',
      boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
      background: 'rgba(255,255,255,0.1)',
    },
  },
  image: {
    width: 100,
    height: 100,
    objectFit: 'contain',
  },
  // Placeholder shown when a Pokemon hs no sprite available
  imagePlaceholder: {
    width: 100,
    height: 100,
    margin: '0 auto',
    background: 'rgba(255,255,255,0.1)',
    borderRadius: 8,
  },
  number: {
    fontSize: 12,
    opacity: 0.5,
    marginTop: 4,
  },
  name: {
    fontWeight: 600,
    textTransform: 'capitalize',
    margin: '4px 0',
    fontSize: 14,
  },
  types: {
    display: 'flex',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 6,
  },
  typeBadge: {
    background: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: '2px 8px',
    fontSize: 11,
    textTransform: 'capitalize',
  },
}));
