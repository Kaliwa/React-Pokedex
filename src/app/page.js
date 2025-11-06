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

  const fetchPage = useCallback(async (pageNum, limitNum, append = false) => {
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
            const raw = item?.types;
            if (Array.isArray(raw)) {
              for (const t of raw) {
                const typeName = typeof t === "string" ? t : t?.type?.name ?? t?.name;
                if (typeName) newTypes.add(typeName);
              }
            } else if (item?.type) {
              if (Array.isArray(item.type)) {
                for (const t of item.type) newTypes.add(t);
              } else newTypes.add(item.type);
            }
          }
          return Array.from(newTypes);
        });
      } catch (e) {}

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
  }, []);

  useEffect(() => {
    setCurrentPage(1);
    fetchPage(1, pageLimit, false);
  }, [pageLimit, fetchPage]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedName(nameFilter), 300);
    return () => clearTimeout(t);
  }, [nameFilter]);

  const filteredPokemons = useMemo(() => {
    return pokemonList.filter((p) => {
      if (debouncedName && typeof p.name === "string") {
        if (!p.name.toLowerCase().includes(debouncedName.toLowerCase())) return false;
      }

      if (selectedTypes.length > 0) {
        const raw = p?.types ?? p?.type ?? [];
        let pTypes = [];
        if (Array.isArray(raw)) {
          pTypes = raw.map((t) => (typeof t === "string" ? t : t?.type?.name ?? t?.name));
        } else if (raw) {
          pTypes = Array.isArray(raw) ? raw : [raw];
        }
        const has = pTypes.some((t) => selectedTypes.includes(t));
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
        setCurrentPage((p) => p + 1);
      }
    };
    window.addEventListener("scroll", onScroll);

    return () => window.removeEventListener("scroll", onScroll);
  }, [hasMore, isLoading]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-4xl flex-col items-center justify-start py-12 px-6 bg-white dark:bg-black sm:items-start">
        <header className="w-full flex items-center justify-between">
          <h1 className="text-2xl font-bold">Pokedex</h1>
          <div className="flex items-center gap-2">
            <label className="text-sm">Limit:</label>
            <select
              value={pageLimit}
              onChange={(e) => setPageLimit(Number(e.target.value))}
              className="border rounded px-2 py-1"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </header>
        
        <div className="w-full mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 w-full sm:w-1/2">
            <input
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
              placeholder="Filtrer par nom..."
              className="w-full border rounded px-3 py-2"
            />
          </div>

          <div className="mt-2 sm:mt-0 w-full sm:w-1/2">
            <div className="flex flex-wrap gap-2">
              {availableTypes.length === 0 ? (
                <span className="text-sm text-zinc-500">Types: —</span>
              ) : (
                availableTypes.map((t) => (
                  <label key={t} className="inline-flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes(t)}
                      onChange={() => {
                        setSelectedTypes((prev) =>
                          prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
                        );
                      }}
                    />
                    <span className="capitalize">{t}</span>
                  </label>
                ))
              )}
            </div>
          </div>
        </div>

        <section className="mt-6 w-full">
          <h2 className="mb-4 text-lg font-semibold">Pokémons</h2>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {filteredPokemons.length === 0 && !isLoading ? (
              <li className="text-sm text-zinc-500">Aucun pokémon trouvé.</li>
            ) : (
              filteredPokemons.map((p) => (
                <li key={p.id ?? p.name}>
                  <PokemonCard pokemon={p} />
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
