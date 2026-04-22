'use client';

import { useEffect, useMemo, useState } from 'react';

const PAGE_LIMIT = 20;

function formatType(typeName) {
  if (!typeName) return '';
  return typeName.charAt(0).toUpperCase() + typeName.slice(1);
}

export default function PokemonPage() {
  const [offset, setOffset] = useState(0);
  const [listReloadKey, setListReloadKey] = useState(0);
  const [pokemonList, setPokemonList] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedPokemon, setSelectedPokemon] = useState(null);
  const [activeType, setActiveType] = useState('');
  const [listLoading, setListLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [listError, setListError] = useState('');
  const [detailError, setDetailError] = useState('');

  const totalPages = useMemo(() => Math.max(1, Math.ceil(totalCount / PAGE_LIMIT)), [totalCount]);
  const currentPage = Math.floor(offset / PAGE_LIMIT) + 1;

  useEffect(() => {
    const controller = new AbortController();
    const loadPokemonList = async () => {
      setListLoading(true);
      setListError('');
      try {
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=${PAGE_LIMIT}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Unable to load Pokemon list right now.');
        }

        const data = await response.json();
        setPokemonList(data.results || []);
        setTotalCount(data.count || 0);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setListError('We could not fetch the Pokemon list. Please try again.');
          setPokemonList([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setListLoading(false);
        }
      }
    };

    loadPokemonList();

    return () => controller.abort();
  }, [offset, listReloadKey]);

  const loadPokemonDetails = async (pokemon) => {
    if (!pokemon?.url) return;
    const controller = new AbortController();
    setSelectedPokemon(null);
    setDetailLoading(true);
    setDetailError('');

    try {
      const response = await fetch(pokemon.url, { signal: controller.signal });

      if (!response.ok) {
        throw new Error('Unable to load Pokemon details right now.');
      }

      const data = await response.json();
      setSelectedPokemon(data);
      setActiveType(data.types?.[0]?.type?.name || '');
    } catch (error) {
      if (error.name !== 'AbortError') {
        setDetailError('We could not fetch Pokemon details. Please select again.');
      }
    } finally {
      if (!controller.signal.aborted) {
        setDetailLoading(false);
      }
    }
  };

  return (
    <section className='mx-auto w-full max-w-7xl py-2'>
      <div className='grid gap-6 lg:grid-cols-[1fr_0.95fr]'>
        <article className='rounded-lg border border-gray-300 bg-white p-5 shadow-sm'>
          <h1 className='mb-4 text-3xl font-bold tracking-tight text-gray-900'>Pokemon Table</h1>
          <div className='overflow-hidden rounded-md border border-gray-300'>
            <table className='min-h-[360px] w-full border-collapse'>
              <thead className='bg-gray-100'>
                <tr>
                  <th className='w-24 border-b border-r border-gray-300 px-3 py-2 text-left text-sm font-medium'>Sr. No.</th>
                  <th className='border-b border-gray-300 px-3 py-2 text-left text-sm font-medium'>Poke Name</th>
                </tr>
              </thead>
              <tbody>
                {listLoading ? (
                  <tr>
                    <td colSpan={2} className='h-[300px] px-3 text-center text-sm text-gray-500'>
                      Loading Pokemon list...
                    </td>
                  </tr>
                ) : listError ? (
                  <tr>
                    <td colSpan={2} className='h-[300px] space-y-3 px-3 py-6 text-center text-sm text-red-600'>
                      <p>{listError}</p>
                      <button
                        type='button'
                        onClick={() => setListReloadKey((current) => current + 1)}
                        className='rounded-md border border-red-300 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50'
                      >
                        Retry
                      </button>
                    </td>
                  </tr>
                ) : pokemonList.length === 0 ? (
                  <tr>
                    <td colSpan={2} className='h-[300px] px-3 text-center text-sm text-gray-500'>
                      No Pokemon available.
                    </td>
                  </tr>
                ) : (
                  pokemonList.map((pokemon, index) => {
                    const serial = offset + index + 1;
                    return (
                      <tr key={pokemon.name} className='transition hover:bg-slate-50'>
                        <td className='border-b border-r border-gray-200 px-3 py-3 text-center text-lg font-medium text-gray-900'>{serial}</td>
                        <td className='border-b border-gray-200 px-3 py-3 text-xl text-gray-900'>
                          <button
                            type='button'
                            onClick={() => loadPokemonDetails(pokemon)}
                            className='text-left capitalize transition hover:text-blue-700 focus:outline-none focus-visible:underline'
                          >
                            {pokemon.name}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            <div className='flex items-center justify-between border-t border-gray-300 px-3 py-3 text-sm'>
              <span className='font-semibold text-gray-700'>Total Pokemon: {totalCount}</span>
              <div className='flex items-center gap-4'>
                <button
                  type='button'
                  onClick={() => setOffset((previous) => Math.max(0, previous - PAGE_LIMIT))}
                  disabled={listLoading || offset === 0}
                  className='rounded border border-gray-300 px-3 py-1 font-medium text-gray-700 transition enabled:hover:border-blue-500 enabled:hover:text-blue-700 disabled:cursor-not-allowed disabled:text-gray-300'
                >
                  Prev.
                </button>
                <span className='min-w-9 text-center font-semibold text-gray-900'>{currentPage}</span>
                <button
                  type='button'
                  onClick={() => setOffset((previous) => previous + PAGE_LIMIT)}
                  disabled={listLoading || currentPage >= totalPages}
                  className='rounded border border-gray-300 px-3 py-1 font-medium text-gray-700 transition enabled:hover:border-blue-500 enabled:hover:text-blue-700 disabled:cursor-not-allowed disabled:text-gray-300'
                >
                  Next
                </button>
                <span className='text-gray-500'>of {totalPages}</span>
              </div>
            </div>
          </div>
        </article>

        <aside className='rounded-lg border border-gray-300 bg-white p-5 shadow-sm'>
          <h2 className='mb-5 text-3xl font-semibold tracking-tight text-gray-900'>
            Pokemon Types {selectedPokemon ? `(${formatType(selectedPokemon.name)})` : ''}
          </h2>

          {detailLoading ? (
            <p className='text-gray-600'>Loading Pokemon details...</p>
          ) : detailError ? (
            <p className='text-red-600'>{detailError}</p>
          ) : !selectedPokemon ? (
            <p className='text-gray-600'>Select a Pokemon name from the table to view details.</p>
          ) : (
            <div className='space-y-6'>
              <div className='inline-flex overflow-hidden rounded border border-gray-300'>
                {(selectedPokemon.types || []).map((item) => {
                  const typeName = item?.type?.name || '';
                  const isActive = activeType === typeName;
                  return (
                    <button
                      key={typeName}
                      type='button'
                      onClick={() => setActiveType(typeName)}
                      className={`min-w-28 border-r border-gray-300 px-4 py-2 text-base font-semibold last:border-r-0 ${
                        isActive ? 'bg-gray-300 text-gray-900' : 'bg-white text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {formatType(typeName)}
                    </button>
                  );
                })}
              </div>

              <div className='space-y-3 text-xl text-gray-900 transition-all duration-200'>
                <p>
                  <span className='font-medium'>Game Indices:</span> {selectedPokemon.game_indices?.length || 0}
                </p>
                <p>
                  <span className='font-medium'>Moves:</span> {selectedPokemon.moves?.length || 0}
                </p>
                <p className='text-sm text-gray-500'>
                  Active Type: <span className='font-semibold'>{formatType(activeType)}</span>
                </p>
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
