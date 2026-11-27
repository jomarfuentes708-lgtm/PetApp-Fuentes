import { useState, useEffect } from "react";

const CUSTOM_BREEDS = [
  {
    label: "Bruno (Aspin)",
    apiPath: "custom-bruno",
    customImage:
      "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=800&q=80",
    customDescription:
      "Bruno is a friendly and loyal Aspin (Asong Pinoy) known for his cheerful energy, adaptability, and affectionate nature as a family companion.",
  },
];

function formatBreedLabel(breed, subBreed = "") {
  const combined = subBreed ? `${subBreed} ${breed}` : breed;
  return combined
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function SearchIcon({ size = 18, color = "#94a3b8" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: "block", flexShrink: 0 }}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

export default function App() {
  const [allBreeds, setAllBreeds] = useState(CUSTOM_BREEDS);
  const [query, setQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedBreed, setSelectedBreed] = useState(null);
  const [dogImage, setDogImage] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const root = document.getElementById("root");
    document.body.style.margin = "0";
    document.body.style.background = "#ffffff";
    if (root) {
      root.style.maxWidth = "100%";
      root.style.width = "100%";
      root.style.margin = "0";
      root.style.padding = "0";
      root.style.border = "none";
    }
  }, []);

  useEffect(() => {
    async function loadBreeds() {
      try {
        const res = await fetch("https://dog.ceo/api/breeds/list/all");
        const data = await res.json();
        if (data.status === "success" && data.message) {
          const list = [...CUSTOM_BREEDS];
          Object.entries(data.message).forEach(([breed, subBreeds]) => {
            if (Array.isArray(subBreeds) && subBreeds.length > 0) {
              subBreeds.forEach((sub) => {
                list.push({
                  label: formatBreedLabel(breed, sub),
                  apiPath: `${breed}/${sub}`,
                });
              });
            } else {
              list.push({
                label: formatBreedLabel(breed),
                apiPath: breed,
              });
            }
          });
          setAllBreeds(list);
        }
      } catch {
        setError("Failed to load dog breed list. Check your internet connection.");
      }
    }
    loadBreeds();
  }, []);

  const filteredBreeds = query.trim()
    ? allBreeds
        .filter((item) =>
          item.label.toLowerCase().includes(query.trim().toLowerCase())
        )
        .slice(0, 8)
    : [];

  async function fetchDescription(breedName) {
    const candidates = [`${breedName} dog`, breedName];
    for (const title of candidates) {
      try {
        const res = await fetch(
          `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
            title
          )}`
        );
        if (res.ok) {
          const data = await res.json();
          if (data.extract && data.type !== "disambiguation") {
            return data.extract;
          }
        }
      } catch {
        // try next candidate
      }
    }
    return `The ${breedName} is a recognized dog breed known for its distinct traits, temperament, and companionship.`;
  }

  async function handleFetch(breedObj = null) {
    const target =
      breedObj ||
      allBreeds.find(
        (b) => b.label.toLowerCase() === query.trim().toLowerCase()
      ) ||
      filteredBreeds[0];

    if (!target) {
      setError("Please select or type a valid dog breed.");
      return;
    }

    setQuery(target.label);
    setShowDropdown(false);
    setLoading(true);
    setError("");

    if (target.customImage) {
      setSelectedBreed(target);
      setDogImage(target.customImage);
      setDescription(target.customDescription);
      setLoading(false);
      return;
    }

    try {
      const [imgRes, descText] = await Promise.all([
        fetch(`https://dog.ceo/api/breed/${target.apiPath}/images/random`),
        fetchDescription(target.label),
      ]);

      const imgData = await imgRes.json();
      if (imgData.status !== "success") {
        throw new Error("Could not fetch dog photo.");
      }

      setSelectedBreed(target);
      setDogImage(imgData.message);
      setDescription(descText);
    } catch {
      setError("Could not fetch dog photo and details. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        background: "#ffffff",
        color: "#0f172a",
        fontFamily: "system-ui, -apple-system, sans-serif",
        padding: "3rem 1rem",
        boxSizing: "border-box",
      }}
    >
      <div style={{ maxWidth: "680px", margin: "0 auto", textAlign: "center" }}>
        <h1
          style={{
            fontSize: "2.35rem",
            fontWeight: 700,
            lineHeight: 1.2,
            marginBottom: "0.6rem",
            color: "#09090b",
          }}
        >
          Discover Your Preferred Dog Breed
        </h1>
        <p style={{ color: "#64748b", marginTop: 0, marginBottom: "2rem" }}>
          Search for a breed to see a photo and learn about it.
        </p>

        {/* Search + Fetch Box */}
        <div style={{ position: "relative", marginBottom: "1.25rem" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
              padding: "0.45rem 0.5rem 0.45rem 0.9rem",
              boxShadow: "0 2px 8px rgba(15, 23, 42, 0.05)",
              background: "#fff",
            }}
          >
            <span style={{ marginRight: "0.65rem", display: "flex", alignItems: "center" }}>
              <SearchIcon size={18} color="#94a3b8" />
            </span>
            <input
              type="text"
              placeholder="Search a dog breed..."
              value={query}
              onFocus={() => setShowDropdown(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowDropdown(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleFetch();
                }
              }}
              style={{
                flex: 1,
                border: "none",
                outline: "none",
                fontSize: "1rem",
                color: "#0f172a",
              }}
            />
            <button
              type="button"
              onClick={() => handleFetch()}
              disabled={loading}
              style={{
                background: "#09090b",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                padding: "0.65rem 1.25rem",
                fontWeight: 600,
                fontSize: "0.95rem",
                cursor: "pointer",
              }}
            >
              {loading ? "Fetching..." : "Fetch"}
            </button>
          </div>

          {/* Breed Suggestions Dropdown */}
          {showDropdown && filteredBreeds.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 6px)",
                left: 0,
                right: 0,
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                boxShadow: "0 10px 25px rgba(15, 23, 42, 0.08)",
                textAlign: "left",
                zIndex: 20,
                overflow: "hidden",
              }}
            >
              {filteredBreeds.map((item) => (
                <button
                  key={item.apiPath}
                  type="button"
                  onClick={() => handleFetch(item)}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "0.7rem 1rem",
                    border: "none",
                    borderBottom: "1px solid #f1f5f9",
                    background: "#ffffff",
                    color: "#1e293b",
                    fontSize: "0.95rem",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#f8fafc")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "#ffffff")
                  }
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {error && (
          <p style={{ color: "#dc2626", fontSize: "0.9rem", marginBottom: "1rem" }}>
            {error}
          </p>
        )}

        {/* Result Card */}
        <div
          style={{
            border: "1px solid #e2e8f0",
            borderRadius: "14px",
            padding: selectedBreed && dogImage ? "1.5rem" : "3.5rem 1.5rem",
            background: "#ffffff",
            boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
            textAlign: selectedBreed && dogImage ? "left" : "center",
          }}
        >
          {!selectedBreed || !dogImage ? (
            <div style={{ color: "#64748b", display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ marginBottom: "0.6rem" }}>
                <SearchIcon size={24} color="#94a3b8" />
              </div>
              <p style={{ margin: 0, fontSize: "0.95rem" }}>
                Your dog photo and breed description will appear here.
              </p>
            </div>
          ) : (
            <div>
              <img
                src={dogImage}
                alt={selectedBreed.label}
                style={{
                  width: "100%",
                  maxHeight: "380px",
                  objectFit: "cover",
                  borderRadius: "10px",
                  marginBottom: "1.25rem",
                  display: "block",
                }}
              />
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "0.75rem",
                  marginBottom: "0.65rem",
                }}
              >
                <h2 style={{ margin: 0, fontSize: "1.45rem", color: "#09090b" }}>
                  {selectedBreed.label}
                </h2>
                {!selectedBreed.customImage && (
                  <button
                    type="button"
                    onClick={() => handleFetch(selectedBreed)}
                    disabled={loading}
                    style={{
                      background: "#f1f5f9",
                      color: "#0f172a",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
                      padding: "0.45rem 0.85rem",
                      fontSize: "0.85rem",
                      fontWeight: 500,
                      cursor: "pointer",
                    }}
                  >
                    New Photo
                  </button>
                )}
              </div>
              <p
                style={{
                  margin: 0,
                  color: "#475569",
                  lineHeight: 1.6,
                  fontSize: "0.95rem",
                }}
              >
                {description}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}