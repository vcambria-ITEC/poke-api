import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { ProgressSpinner } from "primereact/progressspinner";

import "primereact/resources/themes/saga-blue/theme.css";   
import "primereact/resources/primereact.min.css";          
import "primeicons/primeicons.css";                         
import "primeflex/primeflex.css";                           

function PokeListados() {
  const POKEMON_URL = "https://pokeapi.co/api/v2/pokemon?limit=50";
  const ABILITY_URL = "https://pokeapi.co/api/v2/ability?limit=50";

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [pokemons, setPokemons] = useState([]);
  const [abilities, setAbilities] = useState([]);

  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectedPokemon, setSelectedPokemon] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);
  const [pokemonDetail, setPokemonDetail] = useState(null);

  const parseIdFromUrl = (url) => {
    if (!url) return null;
    const parts = url.split("/").filter(Boolean);
    return parts[parts.length - 1];
  };

  const cargarDatos = async () => {
    setLoading(true);
    setError(null);

    try {
      const [r1, r2] = await Promise.all([
        fetch(POKEMON_URL),
        fetch(ABILITY_URL),
      ]);

      if (!r1.ok || !r2.ok) {
        const msg = `Error en fetch: pokemon ${r1.status}, ability ${r2.status}`;
        throw new Error(msg);
      }

      const [d1, d2] = await Promise.all([r1.json(), r2.json()]);

      setPokemons(d1.results || []);
      setAbilities(d2.results || []);
    } catch (err) {
      console.error(err);
      setError(err.message || "Error al cargar datos");
    } finally {
      setLoading(false);
    }
  };

  const recargar = () => cargarDatos();

  const onRowClickPokemon = async (rowData) => {
    setSelectedPokemon(rowData);
    setDialogVisible(true);
    setPokemonDetail(null);
    setDetailError(null);
    setDetailLoading(true);

    try {
      const res = await fetch(rowData.url);
      if (!res.ok) throw new Error(`Detalle: status ${res.status}`);
      const json = await res.json();
      setPokemonDetail(json);
    } catch (err) {
      console.error(err);
      setDetailError(err.message || "Error al obtener detalle");
    } finally {
      setDetailLoading(false);
    }
  };

  const indexBody = (rowData, { rowIndex }) => rowIndex + 1;

  const nameBody = (rowData) => rowData.name;

  const idFromUrlBody = (rowData) => parseIdFromUrl(rowData.url);

  return (
    <div className="p-m-4">
      <h2>Práctico: Doble Listado con PokeAPI</h2>

      <div className="p-d-flex p-jc-between p-ai-center p-mb-3">
        <div>
          <Button
            label="Cargar datos"
            icon="pi pi-download"
            onClick={cargarDatos}
            className="p-mr-2"
            disabled={loading}
          />
          <Button
            label="Recargar"
            icon="pi pi-refresh"
            onClick={recargar}
            className="p-button-secondary"
            disabled={loading}
          />
        </div>

        {loading && (
          <div className="p-d-flex p-ai-center">
            <i className="pi pi-spin pi-spinner" style={{ fontSize: "1.4rem", marginRight: 8 }} />
            <span>Cargando...</span>
          </div>
        )}
      </div>

      {error && (
        <div className="p-mb-3" style={{ color: "var(--red-600)" }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {}
      <div className="p-grid">
        <div className="p-col-12 p-md-6">
          <h3>Pokémon</h3>
          <DataTable
            value={pokemons}
            paginator={false}
            stripedRows
            onRowClick={(e) => onRowClickPokemon(e.data)}
            emptyMessage={loading ? "Cargando..." : "Sin datos"}
          >
            <Column header="#" body={indexBody} style={{ width: "4rem" }} />
            <Column field="name" header="Name" body={nameBody} />
            <Column header="ID" body={idFromUrlBody} style={{ width: "6rem" }} />
          </DataTable>
        </div>

        <div className="p-col-12 p-md-6">
          <h3>Habilidades</h3>
          <DataTable
            value={abilities}
            paginator={false}
            stripedRows
            emptyMessage={loading ? "Cargando..." : "Sin datos"}
          >
            <Column header="#" body={indexBody} style={{ width: "4rem" }} />
            <Column field="name" header="Name" body={nameBody} />
            <Column header="ID" body={idFromUrlBody} style={{ width: "6rem" }} />
          </DataTable>
        </div>
      </div>

      {}
      <Dialog
        header={selectedPokemon ? `Detalle: ${selectedPokemon.name}` : "Detalle"}
        visible={dialogVisible}
        style={{ width: "480px" }}
        onHide={() => {
          setDialogVisible(false);
          setPokemonDetail(null);
          setSelectedPokemon(null);
        }}
      >
        {detailLoading ? (
          <div className="p-d-flex p-jc-center p-ai-center" style={{ minHeight: 120 }}>
            <ProgressSpinner />
            <span style={{ marginLeft: 12 }}>Cargando detalle...</span>
          </div>
        ) : detailError ? (
          <div style={{ color: "var(--red-600)" }}>
            <strong>Error detalle:</strong> {detailError}
          </div>
        ) : pokemonDetail ? (
          <div>
            <p><strong>ID:</strong> {pokemonDetail.id}</p>
            <p><strong>Nombre:</strong> {pokemonDetail.name}</p>
            <p><strong>Altura:</strong> {pokemonDetail.height}</p>
            <p><strong>Peso:</strong> {pokemonDetail.weight}</p>
            <p><strong>Tipos:</strong> {pokemonDetail.types.map(t => t.type.name).join(", ")}</p>
            {pokemonDetail.sprites && (
              <div className="p-d-flex p-flex-column p-ai-center p-mt-3">
                <img
                  src={pokemonDetail.sprites.front_default}
                  alt={pokemonDetail.name}
                  style={{ width: 120, height: 120 }}
                />
              </div>
            )}
          </div>
        ) : (
          <div>Sin detalle disponible</div>
        )}
      </Dialog>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ padding: 16 }}>
        <nav style={{ marginBottom: 16 }}>
          <Link to="/" style={{ marginRight: 12 }}>Home</Link>
          <Link to="/poke">PokeListados</Link>
        </nav>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/poke" element={<PokeListados />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

function Home() {
  return (
    <div>
      <h1>Mi Poke App</h1>
      <p>Ir a <Link to="/poke">/poke</Link> para ver el práctico.</p>
    </div>
  );
}
