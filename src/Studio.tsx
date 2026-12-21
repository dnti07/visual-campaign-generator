import { useEffect, useRef, useState } from "react";
import { initial, draw, sizes, themes, motifs, type Artwork } from "./artwork";

const portable =
  document.documentElement.hasAttribute("data-portable") ||
  ["file:", "about:", "blob:"].includes(location.protocol);
const fields = [
  ["brand", "Brand or artist", 34],
  ["title", "Headline", 44],
  ["sub", "Supporting line", 68],
  ["foot", "Footer", 60],
] as const;

export default function Studio() {
  const [art, set] = useState<Artwork>(initial);
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [message, say] = useState("");
  const [format, choose] = useState<"png" | "jpeg">("png");
  const [ready, mark] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reset, setReset] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const size = sizes[art.size];
  const update = (value: Partial<Artwork>) => {
    set((prev) => ({ ...prev, ...value }));
    say("");
  };
  useEffect(() => {
    let alive = true;
    Promise.all(
      ["Inter", "Instrument", "Plex"].map((font) =>
        document.fonts.load("32px " + font),
      ),
    )
      .catch(() => say("Using fallback typefaces."))
      .finally(() => {
        if (alive) mark(true);
      });
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    if (!canvas.current) return;
    const next = requestAnimationFrame(() => {
      if (canvas.current) draw(canvas.current, art, photo);
    });
    return () => cancelAnimationFrame(next);
  }, [art, photo, ready]);
  async function upload(file?: File) {
    if (!file) return;
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
      file.size > 12 * 1024 * 1024
    ) {
      say("Choose a PNG, JPEG or WebP file up to 12 MB.");
      return;
    }
    setLoading(true);
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      if (img.naturalWidth * img.naturalHeight > 32000000) throw new Error();
      setPhoto(img);
      update({ zoom: 100 });
    } catch {
      say("Could not read this image. Try a file under 32 megapixels.");
    } finally {
      URL.revokeObjectURL(url);
      setLoading(false);
    }
  }
  function save() {
    if (!canvas.current) return;
    draw(canvas.current, art, photo);
    canvas.current.toBlob(
      (blob) => {
        if (!blob) {
          say("Export failed. Please try again.");
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download =
          "campaign-" + size.width + "x" + size.height + "." + format;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        say("Export prepared · " + size.width + " × " + size.height + " px");
      },
      "image/" + format,
      0.95,
    );
  }
  return (
    <>
      <header>
        <div className="logo">
          <svg
            viewBox="0 0 44 44"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.35"
          >
            {Array.from({ length: 9 }, (_, i) => (
              <ellipse
                key={i}
                cx="22"
                cy="22"
                rx="20"
                ry="7.8"
                transform={"rotate(" + i * 20 + " 22 22)"}
              />
            ))}
          </svg>
          Visual Campaign <em>Generator</em>
        </div>
        <div className="actions">
          {!portable && (
            <a className="cloud" href="?mode=classic">
              Cloud studio →
            </a>
          )}
          <button onClick={() => setReset(true)} disabled={loading}>
            Reset
          </button>
          <button
            className="primary"
            onClick={save}
            disabled={!ready || loading}
          >
            Export {format.toUpperCase()} ↓
          </button>
        </div>
      </header>
      <main>
        {reset && (
          <div className="row reset">
            <strong>Restore the original layout and remove your edits?</strong>
            <div className="actions">
              <button onClick={() => setReset(false)}>Cancel</button>
              <button
                onClick={() => {
                  set(initial);
                  setPhoto(null);
                  say("");
                  setReset(false);
                }}
              >
                Restore
              </button>
            </div>
          </div>
        )}
        <section className="workbench">
          <div className="stack settings">
            <div className="stack identity">
              <small>Design studio &nbsp; / &nbsp; 02</small>
              <h1>
                Art <em>direction.</em>
              </h1>
              <p>
                Edit the sample or bring your own image. Everything on this desk
                stays in your browser.
              </p>
            </div>
            <div className="stack">
              <div className="row">
                <h2>Composition</h2>
                <span className="label">01</span>
              </div>
              <div className="motifs">
                {motifs.map((m, i) => (
                  <button
                    aria-pressed={art.motif === i && !photo}
                    disabled={loading}
                    key={m}
                    onClick={() => {
                      setPhoto(null);
                      update({ motif: i });
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="swatches">
                {themes.map(({ name, colors }, i) => (
                  <button
                    key={name}
                    title={name}
                    disabled={Boolean(photo)}
                    aria-label={name}
                    aria-pressed={art.theme === i}
                    style={{
                      background:
                        "linear-gradient(125deg," +
                        colors[0] +
                        "," +
                        colors[2] +
                        "," +
                        colors[3] +
                        ")",
                    }}
                    onClick={() => update({ theme: i })}
                  />
                ))}
                <span>{photo ? "Photo" : themes[art.theme].name}</span>
              </div>
              <label className="range">
                {photo ? "Crop zoom" : "Variation"}
                <input
                  type="range"
                  min={photo ? 100 : 0}
                  max={photo ? 220 : 100}
                  value={photo ? art.zoom : art.phase}
                  onChange={(e) =>
                    update(
                      photo
                        ? { zoom: +e.target.value }
                        : { phase: +e.target.value },
                    )
                  }
                />
                <span>{photo ? art.zoom + "%" : art.phase}</span>
              </label>
              <div className="actions">
                <label className="upload">
                  {loading
                    ? "Reading…"
                    : photo
                      ? "Replace image"
                      : "Use a photograph"}{" "}
                  <span aria-hidden="true">↑</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    aria-label="Use a photograph"
                    disabled={loading}
                    onChange={(e) => {
                      upload(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
                {photo && (
                  <button className="link" onClick={() => setPhoto(null)}>
                    Remove
                  </button>
                )}
              </div>
            </div>
            <div className="stack content">
              <div className="row">
                <h2>Typography</h2>
                <span className="label">02</span>
              </div>
              {fields.map(([key, label, max]) => (
                <label key={key}>
                  {label}
                  <input
                    value={art[key]}
                    maxLength={max}
                    onChange={(e) => update({ [key]: e.target.value })}
                  />
                </label>
              ))}
            </div>
          </div>
          <div className="preview stack">
            <div className="row tools">
              <div className="actions">
                <select
                  aria-label="Canvas size"
                  value={art.size}
                  onChange={(e) => update({ size: +e.target.value })}
                >
                  {sizes.map((s, i) => (
                    <option key={s.label} value={i}>
                      {s.label} · {s.width} × {s.height}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Export format"
                  value={format}
                  onChange={(e) => choose(e.target.value as "png" | "jpeg")}
                >
                  <option value="png">PNG</option>
                  <option value="jpeg">JPEG</option>
                </select>
              </div>
              <span className="label">Live proof</span>
            </div>
            <div className="board">
              <canvas
                ref={canvas}
                role="img"
                aria-label={"Campaign preview — " + art.title}
                key={art.size + "-" + art.motif}
                style={{ aspectRatio: String(size.width / size.height) }}
              />
            </div>
            <div className="row caption">
              <span className="label">
                {size.width} × {size.height} px
              </span>
              <span>
                {photo
                  ? "Your photograph"
                  : motifs[art.motif] + " / " + themes[art.theme].name}
              </span>
            </div>
          </div>
        </section>
      </main>
      <footer>
        <span>Visual Campaign Generator &nbsp; / &nbsp; Volume II</span>
        <span>Export before closing</span>
        <a href="https://github.com/dnti07/visual-campaign-generator/tree/v1-original">
          Version 1 →
        </a>
      </footer>
      {message && (
        <button className="feedback" onClick={() => say("")}>
          <span role="status">{message}</span> ×
        </button>
      )}
    </>
  );
}
