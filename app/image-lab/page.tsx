"use client";

import { useState } from "react";

export default function ImageLab() {
  const [prompt, setPrompt] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generateImage() {
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Generation failed.");
      }

      setImageUrl(data.imageUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        maxWidth: 800,
        margin: "40px auto",
        padding: 20,
      }}
    >
      <h1>Creative Image Lab</h1>
      <p>Generate images with FLUX Schnell.</p>

      <textarea
        value={prompt}
        onChange={(event) =>
          setPrompt(event.target.value)
        }
        placeholder="Describe your image..."
        maxLength={4000}
        rows={5}
        style={{
          width: "100%",
          padding: 16,
          border: "1px solid #ccc",
          borderRadius: 12,
        }}
      />

      <button
        onClick={generateImage}
        disabled={loading || !prompt.trim()}
        style={{ marginTop: 16 }}
      >
        {loading ? "Generating..." : "Generate Image"}
      </button>

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      {imageUrl && (
        <section style={{ marginTop: 24 }}>
          <img
            src={imageUrl}
            alt="Generated image"
            style={{
              width: "100%",
              borderRadius: 16,
            }}
          />

          <a
            href={imageUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open image ↗
          </a>
        </section>
      )}
    </main>
  );
}