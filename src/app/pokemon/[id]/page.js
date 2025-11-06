import React from "react";
import Link from "next/link";
import Image from "next/image";
import { getPokemon } from "../../../lib/pokedex";

export default async function Page({ params }) {
  const { id } = await params;
  let pokemon = null;
  try {
    pokemon = await getPokemon(id);
  } catch (e) {
    pokemon = null;
  }

  if (!pokemon) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold">Pokémon introuvable</h1>
      </div>
    );
  }

  const image = pokemon.image ?? pokemon.sprite ?? null;
  const typesRaw = pokemon.types ?? pokemon.type ?? [];
  const types = Array.isArray(typesRaw)
    ? typesRaw.map((typeItem) => (typeof typeItem === "string" ? typeItem : typeItem?.type?.name ?? typeItem?.name))
    : [typesRaw];
  const stats = pokemon.stats ?? pokemon.stat ?? {};

  return (
    <div className="p-8">
      <div className="max-w-3xl mx-auto bg-white rounded-lg p-6 shadow">
        <div className="flex items-start justify-between gap-6">
          <div>
            <Link href="/" className="inline-block text-sm text-zinc-600 hover:underline">
              ← Retour à la liste
            </Link>
          </div>

        </div>

        <div className="flex gap-6 items-center mt-4">
          <div>
            {image ? (
              <div className="h-40 w-40 relative">
                <Image src={image} alt={pokemon.name} width={160} height={160} className="object-contain" />
              </div>
            ) : (
              <div className="h-40 w-40 bg-zinc-100 flex items-center justify-center">No image</div>
            )}
          </div>
          <div>
            <h1 className="text-3xl font-bold capitalize">{pokemon.name}</h1>
            <div className="text-sm text-zinc-500">#{pokemon.id ?? pokemon.pokedexId}</div>
            <div className="mt-3 flex gap-2">
              {types.map((typeName) => (
                <span key={typeName} className="text-xs rounded-full border px-2 py-0.5 bg-zinc-50 capitalize">{typeName}</span>
              ))}
            </div>
          </div>
        </div>

        <section className="mt-6">
          <h2 className="text-xl font-semibold">Stats</h2>
          <ul className="mt-2 grid grid-cols-2 gap-2">
            {stats && Object.keys(stats).length > 0 ? (
              Object.entries(stats).map(([k, v]) => (
                <li key={k} className="text-sm">
                  <strong className="capitalize">{k.replace(/_/g, " ")}:</strong> {v}
                </li>
              ))
            ) : (
              <li className="text-sm text-zinc-500">Aucune statistique disponible.</li>
            )}
          </ul>
        </section>

        {pokemon.evolutions && pokemon.evolutions.length > 0 && (
          <section className="mt-6">
            <h2 className="text-xl font-semibold">Évolutions</h2>
            <ul className="mt-2 flex gap-3">
              {pokemon.evolutions.map((evolution) => (
                <li key={evolution.pokedexId ?? evolution.name} className="text-sm">
                  {evolution.pokedexId ? (
                    <Link href={`/pokemon/${evolution.pokedexId}`} className="text-sm text-zinc-700 hover:underline">
                      {evolution.name} <span className="text-zinc-500">(#{evolution.pokedexId})</span>
                    </Link>
                  ) : (
                    <span>{evolution.name}</span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
