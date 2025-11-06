"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

export default function PokemonCard({ pokemon }) {
  const id = pokemon?.id ?? pokemon?.pokedexId ?? null;
  const name = pokemon?.name ?? "-";
  const image = pokemon?.image ?? pokemon?.sprite ?? null;

  let types = [];
  if (Array.isArray(pokemon?.types)) {
    types = pokemon.types.map((rawType) => (typeof rawType === "string" ? rawType : rawType.type?.name ?? rawType.name));
  } else if (Array.isArray(pokemon?.types?.type)) {
    types = pokemon.types.type;
  } else if (pokemon?.type) {
    types = Array.isArray(pokemon.type) ? pokemon.type : [pokemon.type];
  }

  const card = (
    <article className="group rounded-xl border bg-white p-3 text-center shadow-sm transition-transform hover:-translate-y-1 hover:scale-[1.02] hover:shadow-lg">
      <div className="text-xs text-zinc-500 mb-1">#{id ?? "—"}</div>
      {image ? (
        <div className="mx-auto my-2 h-24 w-24 relative">
          <Image src={image} alt={name} width={96} height={96} className="object-contain" />
        </div>
      ) : (
        <div className="mx-auto my-2 h-24 w-24 flex items-center justify-center bg-zinc-100 text-zinc-400">No image</div>
      )}
      <div className="font-semibold text-sm capitalize">{name}</div>
      {types && types.length > 0 && (
        <div className="mt-2 flex items-center justify-center gap-2 flex-wrap">
          {types.map((typeName, index) => {
            const classKey = String(typeName).toLowerCase().replace(/[^a-z0-9]+/g, "-");
            return (
              <span key={index} className={`type-badge type-${classKey}`}>{String(typeName)}</span>
            );
          })}
        </div>
      )}
    </article>
  );

  if (id != null) {
    return (
      <Link href={`/pokemon/${id}`}>
        {card}
      </Link>
    );
  }

  return card;
}
