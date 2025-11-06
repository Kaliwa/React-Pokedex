"use client";

import React from "react";

export default function PokemonCard({ pokemon }) {
  const id = pokemon?.id ?? pokemon?.pokedexId ?? null;
  const name = pokemon?.name ?? "-";
  const image = pokemon?.image ?? pokemon?.sprite ?? null;

  let types = [];
  if (Array.isArray(pokemon?.types)) {
    types = pokemon.types.map((t) => (typeof t === "string" ? t : t.type?.name ?? t.name));
  } else if (Array.isArray(pokemon?.types?.type)) {
    types = pokemon.types.type;
  } else if (pokemon?.type) {
    types = Array.isArray(pokemon.type) ? pokemon.type : [pokemon.type];
  }

  return (
    <article className="pokemon-card rounded-lg border p-3 text-center bg-white shadow-sm hover:translate-y-1 hover:scale-105 hover:shadow-lg transition-transform">
      <div className="text-xs text-zinc-500">#{id ?? "—"}</div>
      {image ? (
        <img src={image} alt={name} className="mx-auto my-2 h-20 w-20 object-contain" />
      ) : (
        <div className="mx-auto my-2 h-20 w-20 flex items-center justify-center bg-zinc-100 text-zinc-400">No image</div>
      )}
      <div className="font-medium text-sm capitalize">{name}</div>
      {types && types.length > 0 && (
        <div className="mt-2 flex items-center justify-center gap-2">
          {types.map((t, i) => (
            <span
              key={i}
              className="text-xs rounded-full border px-2 py-0.5 bg-zinc-50"
            >
              {String(t)}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
