"use client";

import React, { useEffect, useState, useCallback, useRef, useMemo } from "react";
import { getPokemons } from "../lib/pokedex";
import PokemonCard from "../components/PokemonCard";

export default function Page() {
  const [pageLimit, setPageLimit] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [pokemonList, setPokemonList] = useState([]);
  const [nameFilter, setNameFilter] = useState("");
  const [availableTypes, setAvailableTypes] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [debouncedName, setDebouncedName] = useState("");
  const [hasMore, setHasMore] = useState(true);

  const fetchingRef = useRef(false);
  const isInitialMountRef = useRef(true);

  const fetchPage = useCallback(
    async (pageNum, limitNum, append = false) => {
      if (fetchingRef.current) return;
      fetchingRef.current = true;
      setIsLoading(true);
      try {
        const response = await getPokemons({ limit: limitNum, page: pageNum });
        let items = [];
        if (Array.isArray(response)) items = response;
        else if (response && Array.isArray(response.results)) items = response.results;
        else if (response && Array.isArray(response.pokemons)) items = response.pokemons;

        try {
          setAvailableTypes((prev) => {
            const newTypes = new Set(prev);
            for (const item of items) {
              const raw = item?.types ?? item?.type ?? [];
              if (Array.isArray(raw)) {
                for (const rawType of raw) {
                  const typeName = typeof rawType === "string" ? rawType : rawType?.type?.name ?? rawType?.name;
                  if (typeName) newTypes.add(typeName);
                }
              } else if (raw) {
                const typeName = typeof raw === "string" ? raw : raw?.type?.name ?? raw?.name;
                if (typeName) newTypes.add(typeName);
              }
            }
            return Array.from(newTypes);
          });
        } catch (e) {
          console.error("Failed to extract types:", e);
        }

        if (append) {
          setPokemonList((prev) => {
            const map = new Map(prev.map((item) => [item.id ?? item.name, item]));
            for (const item of items) map.set(item.id ?? item.name, item);
            return Array.from(map.values());
          });
        } else {
          setPokemonList(items);
        }

        setHasMore(items.length === 0 ? false : items.length >= limitNum);
      } catch (err) {
        setHasMore(false);
      } finally {
        fetchingRef.current = false;
        setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    setCurrentPage(1);
    fetchPage(1, pageLimit, false);
  }, [pageLimit]);

  useEffect(() => {
    const timeoutId = setTimeout(() => setDebouncedName(nameFilter), 300);
    return () => clearTimeout(timeoutId);
  }, [nameFilter]);

  const clearFilters = useCallback(() => {
    setNameFilter("");
    setSelectedTypes([]);
    setDebouncedName("");
    setCurrentPage(1);
    setHasMore(true);
    fetchPage(1, pageLimit, false);
  }, [fetchPage, pageLimit]);

  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }
    setCurrentPage(1);
    setHasMore(true);
    fetchPage(1, pageLimit, false);
  }, [debouncedName, selectedTypes]);

  const filteredPokemons = useMemo(() => {
    return pokemonList.filter((pokemonItem) => {
      if (debouncedName && typeof pokemonItem.name === "string") {
        if (!pokemonItem.name.toLowerCase().includes(debouncedName.toLowerCase())) return false;
      }

      if (selectedTypes.length > 0) {
        const raw = pokemonItem?.types ?? pokemonItem?.type ?? [];
        let pTypes = [];
        if (Array.isArray(raw)) pTypes = raw.map((rawType) => (typeof rawType === "string" ? rawType : rawType?.type?.name ?? rawType?.name));
        else if (raw) pTypes = Array.isArray(raw) ? raw : [raw];
        const has = pTypes.some((typeName) => selectedTypes.includes(typeName));
        if (!has) return false;
      }

      return true;
    });
  }, [pokemonList, debouncedName, selectedTypes]);

  useEffect(() => {
    if (currentPage === 1) return;
    fetchPage(currentPage, pageLimit, true);
  }, [currentPage, pageLimit, fetchPage]);

  useEffect(() => {
    const onScroll = () => {
      if (!hasMore || isLoading) return;
      const scrollPosition = window.innerHeight + window.scrollY;
      const threshold = document.body.offsetHeight - 300;
        if (scrollPosition >= threshold) {
        setCurrentPage((prevPage) => prevPage + 1);
      }
    };
    window.addEventListener("scroll", onScroll);

    return () => window.removeEventListener("scroll", onScroll);
  }, [hasMore, isLoading]);

  return (
    <div className="min-h-screen bg-zinc-50 font-sans">
      <main className="mx-auto w-full max-w-5xl p-6">
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Pokedex</h1>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <input
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
              placeholder="Filtrer par nom..."
              className="flex-1 rounded-lg px-3 py-2 shadow-sm border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />

            <label className="flex items-center gap-2 text-sm">
              <span className="text-sm">Limit</span>
              <select
                value={pageLimit}
                onChange={(e) => setPageLimit(Number(e.target.value))}
                className="rounded-lg px-3 py-2 border border-zinc-200 bg-white"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </label>

            {(nameFilter || selectedTypes.length > 0) && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-2 rounded-lg px-3 py-2 bg-white border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50"
              >
                Effacer les filtres
              </button>
            )}
          </div>
        </header>

        <div className="mt-6">
          <div className="flex flex-wrap gap-2">
            {availableTypes.length === 0 ? (
              <span className="text-sm text-zinc-500">Types: —</span>
              ) : (
              availableTypes.map((typeName) => {
                const active = selectedTypes.includes(typeName);
                return (
                  <button
                    key={typeName}
                    type="button"
                    onClick={() =>
                      setSelectedTypes((prev) => (prev.includes(typeName) ? prev.filter((prevType) => prevType !== typeName) : [...prev, typeName]))
                    }
                    className={`type-pill type-${String(typeName).toLowerCase().replace(/[^a-z0-9]+/g, "-")}${
                      active ? " active" : ""
                    }`}
                  >
                    <span className="capitalize">{typeName}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <section className="mt-6">
          <h2 className="mb-4 text-lg font-semibold">Pokémons</h2>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {filteredPokemons.length === 0 && !isLoading ? (
              <li className="text-sm text-zinc-500">Aucun pokémon trouvé.</li>
            ) : (
              filteredPokemons.map((pokemonItem) => (
                <li key={pokemonItem.id ?? pokemonItem.name}>
                  <PokemonCard pokemon={pokemonItem} />
                </li>
              ))
            )}
          </ul>

          <div className="mt-6 flex items-center justify-center">
            {isLoading && <span className="text-sm text-zinc-600">Chargement...</span>}
            {!hasMore && pokemonList.length > 0 && <span className="text-sm text-zinc-500">Plus de pokémons.</span>}
          </div>
        </section>
      </main>
    </div>
  );
}
