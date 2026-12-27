"use client";

import { useState } from "react";

import type { MediaKind } from "@/lib/types";

interface Props {
  busy: boolean;

  onSend: (
    prompt: string,
    kind: MediaKind,
    referenceUrl?: string
  ) => void;
}

export default function PromptInput({
  busy,
  onSend,
}: Props) {
  const [prompt, setPrompt] = useState("");

  const [kind, setKind] =
    useState<MediaKind>("image");

  const [referenceUrl, setReferenceUrl] =
    useState<string>();

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function uploadImage(file?: File) {
    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const form = new FormData();
      form.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: form,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Upload failed."
        );
      }

      setReferenceUrl(result.url);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  function submit() {
    if (!prompt.trim() || busy || uploading) return;

    onSend(prompt.trim(), kind, referenceUrl);

    setPrompt("");
    setReferenceUrl(undefined);
    setError("");
  }

  return (
    <div className="composer-wrap">
      <form
        className="composer"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <textarea
          value={prompt}
          onChange={(event) =>
            setPrompt(event.target.value)
          }
          placeholder="Describe your creative idea..."
          maxLength={4000}
          rows={3}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              submit();
            }
          }}
        />

        {referenceUrl && (
          <div className="attachment">
            Reference attached

            <button
              type="button"
              className="secondary"
              onClick={() => setReferenceUrl(undefined)}
            >
              Remove
            </button>
          </div>
        )}

        <div className="composer-controls">
          <div className="control-group">
            <select
              value={kind}
              disabled={busy}
              aria-label="Output type"
              onChange={(event) =>
                setKind(event.target.value as MediaKind)
              }
            >
              <option value="image">Image</option>
              <option value="video">Video</option>
            </select>

            <label className="upload-button">
              {uploading ? "Uploading..." : "+ Reference"}

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={busy || uploading}
                hidden
                onChange={(event) => {
                  void uploadImage(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={busy || uploading || !prompt.trim()}
          >
            {busy ? "Generating..." : "Generate ↑"}
          </button>
        </div>
      </form>

      {error && <p className="error">{error}</p>}

      <p className="composer-hint">
        Enter to generate · Shift + Enter for a new line
      </p>
    </div>
  );
}