import type { MediaItem } from "@/lib/types";

interface Props {
  media: MediaItem;
}

export default function MediaResultCard({ media }: Props) {
  return (
    <div className="media-card">
      {media.type === "image" ? (
        <img
          src={media.url}
          alt="Generated creative result"
          className="result-image"
        />
      ) : (
        <video
          src={media.url}
          controls
          playsInline
          className="result-video"
        />
      )}

      <div className="media-footer">
        <span>
          {media.type === "image"
            ? "Generated image"
            : "Generated video"}
        </span>

        <a
          href={media.url}
          target="_blank"
          rel="noopener noreferrer"
          download
          className="small-button"
        >
          Open / Save ↗
        </a>
      </div>
    </div>
  );
}