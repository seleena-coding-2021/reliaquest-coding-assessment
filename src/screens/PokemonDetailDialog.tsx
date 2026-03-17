import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { tss } from '../tss';
// Importing GET_POKEMON_DETAILS query and PokemonDetail type from the shared hook file
import { GET_POKEMON_DETAILS, PokemonDetail } from 'src/hooks/useGetPokemons';

export const PokemonDetailDialog = () => {
  // useParams reads the :id from the route /list/pokemon/:id
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { classes } = useStyles();

  // Pass id as a Number - the API expects INT!, not String!
  // skips: !id prevents the query from running if id is undefined
  const { data, loading, error } = useQuery<{ pokemon: any[] }>(GET_POKEMON_DETAILS, {
    variables: { id: Number(id) },
    skip: !id,
  });

  // Close dialog on Escape key as additional keyboard shortcut
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') navigate('/list');
    };
    document.addEventListener('keydown', handleKey);
    // Cleanup listener when component unmounts
    return () => document.removeEventListener('keydown', handleKey);
  }, [navigate]);

  const raw = data?.pokemon?.[0];

  // Map the raw GraphQL response to the typed PokemonDetail interface
  const pokemon: PokemonDetail | null = raw
    ? {
        id: raw.id,
        name: raw.pokemonspecy?.pokemonspeciesnames?.[0]?.name ?? 'Unknown',
        sprite: raw.pokemonsprites?.[0]?.sprites ?? undefined,
        types:
          raw.pokemontypes
            ?.map((t: any) => t.type.typenames?.[0]?.name as string)
            .filter(Boolean) ?? [],
        // Height and weight are stored in decimetres/hectograms in the API,
        // divided by 10 in the UI to convert to metres/kilograms
        height: raw.height,
        weight: raw.weight,
        captureRate: raw.pokemonspecy?.capture_rate,
        stats:
          raw.pokemonstats?.map((s: any) => ({
            name: s.stat.name as string,
            value: s.base_stat as number,
          })) ?? [],
      }
    : null;

  return (
    // Backdrop — covers the full screen and navigates back to /list when clicked
    // role="button" and onKeyDown satisfy accessibility linting rules
    <div
      className={classes.backdrop}
      role="button"
      tabIndex={0}
      onClick={() => navigate('/list')}
      onKeyDown={(e) => e.key === 'Escape' && navigate('/list')}
    >
      {/* role="dialog" and aria-model tell screen readers this is a modal */}
      <div
        className={classes.dialog}
        role="dialog"
        aria-modal="true"
        aria-label={pokemon?.name ?? 'Pokémon details'}
      >
        {/* Close button navigates back to the list page */}
        <button className={classes.closeBtn} onClick={() => navigate('/list')}>
          ✕
        </button>

        {/* Loading, error, and empty space */}
        {loading && <div className={classes.status}>Loading...</div>}
        {error && <div className={classes.status}>Failed to load Pokémon details.</div>}
        {!loading && !error && !pokemon && <div className={classes.status}>Pokémon not found.</div>}

        {/* Detail content - only rendered when dara is available */}
        {pokemon && (
          <>
            {pokemon.sprite && (
              <img className={classes.image} src={pokemon.sprite} alt={pokemon.name} />
            )}
            <h2 className={classes.name}>{pokemon.name}</h2>
            <p className={classes.subtext}>#{pokemon.id}</p>

            {/* Type badges */}
            <div className={classes.types}>
              {pokemon.types?.map((type) => (
                <span key={type} className={classes.typeBadge}>
                  {type}
                </span>
              ))}
            </div>

            {/* Height, weight, and capture rate info grid */}
            <div className={classes.infoGrid}>
              <div className={classes.infoItem}>
                <span className={classes.infoLabel}>Height</span>
                {/* Divide by 10 to convert decimetres to metres */}
                <span>{((pokemon.height ?? 0) / 10).toFixed(1)} m</span>
              </div>
              <div className={classes.infoItem}>
                <span className={classes.infoLabel}>Weight</span>
                {/* Divide by 10 to convert hectograms to kilograms */}
                <span>{((pokemon.weight ?? 0) / 10).toFixed(1)} kg</span>
              </div>
              <div className={classes.infoItem}>
                <span className={classes.infoLabel}>Capture Rate</span>
                <span>{pokemon.captureRate ?? '—'}</span>
              </div>
            </div>

            {/* Base stats section with animated bar chart */}
            {pokemon.stats && pokemon.stats.length > 0 && (
              <div className={classes.stats}>
                <h3 className={classes.statsTitle}>Base Stats</h3>
                {pokemon.stats.map((stat) => (
                  <div key={stat.name} className={classes.statRow}>
                    <span className={classes.statName}>{stat.name}</span>
                    {/* Bar width is a percentage of max stat value (255) */}
                    <div className={classes.statBarTrack}>
                      <div
                        className={classes.statBarFill}
                        style={{ width: `${Math.min((stat.value / 255) * 100, 100)}%` }}
                      />
                    </div>
                    <span className={classes.statValue}>{stat.value}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

const useStyles = tss.create(({ theme }) => ({
  // Fixed backdrop covers entire viewport and sits above all other content
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  // Dialog panel - scrollable for Pokemon with many stats
  dialog: {
    background: '#1e1e2e',
    color: theme.color.text.primary,
    borderRadius: 16,
    padding: 32,
    width: '90%',
    maxWidth: 480,
    maxHeight: '85vh',
    overflowY: 'auto',
    position: 'relative',
    textAlign: 'center',
    boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
  },
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 16,
    background: 'none',
    border: 'none',
    color: theme.color.text.primary,
    fontSize: 18,
    cursor: 'pointer',
    opacity: 0.6,
    '&:hover': { opacity: 1 },
  },
  status: {
    textAlign: 'center',
    padding: '40px 0',
    opacity: 0.7,
  },
  image: {
    width: 180,
    height: 180,
    objectFit: 'contain',
  },
  name: {
    textTransform: 'capitalize',
    fontSize: 28,
    fontWeight: 700,
    margin: '8px 0 4px',
  },
  subtext: {
    opacity: 0.5,
    fontSize: 14,
    margin: '0 0 12px',
  },
  types: {
    display: 'flex',
    justifyContent: 'center',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  typeBadge: {
    background: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: '3px 12px',
    fontSize: 13,
    textTransform: 'capitalize',
  },
  infoGrid: {
    display: 'flex',
    justifyContent: 'center',
    gap: 24,
    marginBottom: 24,
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    fontSize: 14,
  },
  infoLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    opacity: 0.5,
    letterSpacing: 1,
  },
  stats: {
    textAlign: 'left',
  },
  statsTitle: {
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
    opacity: 0.5,
    marginBottom: 12,
  },
  statRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  statName: {
    width: 120,
    fontSize: 12,
    textTransform: 'capitalize',
    opacity: 0.8,
    flexShrink: 0,
  },
  statBarTrack: {
    flex: 1,
    height: 6,
    background: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  // CSS tansition animates the bar filling in when the dialog opens
  statBarFill: {
    height: '100%',
    background: 'rgba(255,255,255,0.6)',
    borderRadius: 4,
    transition: 'width 0.4s ease',
  },
  statValue: {
    width: 30,
    fontSize: 12,
    textAlign: 'right',
    opacity: 0.8,
  },
}));
