import { useState, useEffect } from "react";

const STORAGE_KEY = "pet_app_records_v1";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=300&q=80";

const INITIAL_PETS = [
  {
    id: 1,
    name: "Mochi",
    species: "Cat",
    breed: "Puspin",
    age: 1,
    status: "Available",
    image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: 2,
    name: "Bruno",
    species: "Dog",
    breed: "Aspin",
    age: 2,
    status: "Available",
    image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: 3,
    name: "Luna",
    species: "Dog",
    breed: "Shih Tzu",
    age: 3,
    status: "Adopted",
    image: "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=300&q=80",
  },
];

export default function App() {
  const [pets, setPets] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_PETS;
    } catch {
      return INITIAL_PETS;
    }
  });

  const [name, setName] = useState("");
  const [species, setSpecies] = useState("Dog");
  const [breed, setBreed] = useState("");
  const [age, setAge] = useState("");
  const [status, setStatus] = useState("Available");
  const [image, setImage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [filterSpecies, setFilterSpecies] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pets));
  }, [pets]);

  function resetForm() {
    setName("");
    setSpecies("Dog");
    setBreed("");
    setAge("");
    setStatus("Available");
    setImage("");
    setEditingId(null);
  }

  function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !breed.trim() || age === "") return;

    const petData = {
      name: name.trim(),
      species,
      breed: breed.trim(),
      age: Number(age),
      status,
      image: image.trim() || DEFAULT_IMAGE,
    };

    if (editingId !== null) {
      setPets((prev) =>
        prev.map((pet) => (pet.id === editingId ? { ...pet, ...petData } : pet))
      );
    } else {
      setPets((prev) => [...prev, { id: Date.now(), ...petData }]);
    }

    resetForm();
  }

  function handleEdit(pet) {
    setEditingId(pet.id);
    setName(pet.name);
    setSpecies(pet.species);
    setBreed(pet.breed);
    setAge(String(pet.age));
    setStatus(pet.status);
    setImage(pet.image || "");
  }

  function handleDelete(id) {
    setPets((prev) => prev.filter((pet) => pet.id !== id));
    if (editingId === id) resetForm();
  }

  const filteredPets = pets.filter((pet) => {
    const matchesSpecies = filterSpecies === "All" || pet.species === filterSpecies;
    const matchesSearch =
      pet.name.toLowerCase().includes(search.toLowerCase()) ||
      pet.breed.toLowerCase().includes(search.toLowerCase());
    return matchesSpecies && matchesSearch;
  });

  const inputStyle = {
    padding: "0.55rem 0.7rem",
    borderRadius: "6px",
    border: "1px solid #cbd5e1",
    fontSize: "0.95rem",
  };

  return (
    <div
      style={{
        maxWidth: "960px",
        margin: "2rem auto",
        padding: "0 1rem",
        fontFamily: "system-ui, -apple-system, sans-serif",
        color: "#1e293b",
      }}
    >
      <h1 style={{ marginBottom: "1.5rem" }}>Pet App</h1>

      <form
        onSubmit={handleSubmit}
        style={{
          background: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: "10px",
          padding: "1.25rem",
          marginBottom: "1.5rem",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "0.75rem",
        }}
      >
        <input
          type="text"
          placeholder="Pet name *"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={inputStyle}
        />
        <select
          value={species}
          onChange={(e) => setSpecies(e.target.value)}
          style={inputStyle}
        >
          <option value="Dog">Dog</option>
          <option value="Cat">Cat</option>
          <option value="Other">Other</option>
        </select>
        <input
          type="text"
          placeholder="Breed *"
          value={breed}
          onChange={(e) => setBreed(e.target.value)}
          required
          style={inputStyle}
        />
        <input
          type="number"
          min="0"
          placeholder="Age (years) *"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          required
          style={inputStyle}
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          style={inputStyle}
        >
          <option value="Available">Available</option>
          <option value="Adopted">Adopted</option>
        </select>
        <input
          type="text"
          placeholder="Image URL (optional)"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          style={inputStyle}
        />

        <div
          style={{
            gridColumn: "1 / -1",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
            marginTop: "0.25rem",
          }}
        >
          <label style={{ fontSize: "0.9rem", color: "#475569" }}>
            Or upload photo:{" "}
            <input type="file" accept="image/*" onChange={handleFileUpload} />
          </label>

          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="submit"
              style={{
                background: "#2563eb",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                padding: "0.55rem 1.1rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {editingId !== null ? "Update Pet" : "Add Pet"}
            </button>
            {editingId !== null && (
              <button
                type="button"
                onClick={resetForm}
                style={{
                  background: "#e2e8f0",
                  color: "#1e293b",
                  border: "none",
                  borderRadius: "6px",
                  padding: "0.55rem 1rem",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </form>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.75rem",
          marginBottom: "1.25rem",
        }}
      >
        <input
          type="text"
          placeholder="Search by name or breed..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ ...inputStyle, flex: "1 1 240px" }}
        />
        <select
          value={filterSpecies}
          onChange={(e) => setFilterSpecies(e.target.value)}
          style={inputStyle}
        >
          <option value="All">All Species</option>
          <option value="Dog">Dog</option>
          <option value="Cat">Cat</option>
          <option value="Other">Other</option>
        </select>
      </div>

      {filteredPets.length === 0 ? (
        <p style={{ textAlign: "center", color: "#64748b", padding: "2rem" }}>
          No pets found.
        </p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
            gap: "1rem",
          }}
        >
          {filteredPets.map((pet) => (
            <div
              key={pet.id}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: "10px",
                overflow: "hidden",
                background: "#fff",
                boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
              }}
            >
              <img
                src={pet.image || DEFAULT_IMAGE}
                alt={pet.name}
                onError={(e) => {
                  e.currentTarget.src = DEFAULT_IMAGE;
                }}
                style={{
                  width: "100%",
                  height: "170px",
                  objectFit: "cover",
                  display: "block",
                }}
              />
              <div style={{ padding: "0.9rem" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "0.35rem",
                  }}
                >
                  <strong style={{ fontSize: "1.1rem" }}>{pet.name}</strong>
                  <span
                    style={{
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      padding: "0.2rem 0.55rem",
                      borderRadius: "999px",
                      background:
                        pet.status === "Available" ? "#dcfce7" : "#fef3c7",
                      color:
                        pet.status === "Available" ? "#166534" : "#92400e",
                    }}
                  >
                    {pet.status}
                  </span>
                </div>
                <p style={{ margin: "0.2rem 0", color: "#475569", fontSize: "0.9rem" }}>
                  {pet.species} • {pet.breed}
                </p>
                <p style={{ margin: "0.2rem 0 0.85rem", color: "#64748b", fontSize: "0.85rem" }}>
                  Age: {pet.age} {pet.age === 1 ? "year" : "years"}
                </p>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => handleEdit(pet)}
                    style={{
                      flex: 1,
                      padding: "0.4rem",
                      borderRadius: "6px",
                      border: "1px solid #cbd5e1",
                      background: "#fff",
                      cursor: "pointer",
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(pet.id)}
                    style={{
                      flex: 1,
                      padding: "0.4rem",
                      borderRadius: "6px",
                      border: "none",
                      background: "#fee2e2",
                      color: "#b91c1c",
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}