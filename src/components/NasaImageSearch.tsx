"use client";

import { FormEvent, useEffect, useState } from "react";
import { ArrowUpRight, Image as ImageIcon, LoaderCircle, Search } from "lucide-react";

type NasaItem = {
  nasa_id: string;
  title: string;
  date_created?: string;
  center?: string;
  photographer?: string;
  secondary_creator?: string;
  description?: string;
  keywords?: string[];
  preview?: string;
  nasa_url?: string;
};

const presets = ["Orion Nebula", "Crab Nebula", "Pleiades star cluster", "Vela pulsar", "Messier 87"];

export default function NasaImageSearch() {
  const [query, setQuery] = useState("Orion Nebula");
  const [items, setItems] = useState<NasaItem[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalHits, setTotalHits] = useState(0);
  const [selectedItem, setSelectedItem] = useState<NasaItem | null>(null);

  useEffect(() => {
    if (!selectedItem) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedItem(null);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedItem]);

  async function search(term: string, requestedPage = 1) {
    const clean = term.trim();
    if (!clean || loading) return;
    setQuery(clean);
    setLoading(true);
    setError("");
    setSearched(true);
    if (requestedPage === 1) {
      setItems([]);
      setPage(1);
      setTotalHits(0);
    }
    try {
      const url = new URL("https://images-api.nasa.gov/search");
      url.searchParams.set("q", clean);
      url.searchParams.set("media_type", "image");
      url.searchParams.set("page_size", "12");
      url.searchParams.set("page", String(requestedPage));
      const response = await fetch(url.toString(), { headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("NASA's image service returned an error. Please try again.");
      const payload = await response.json();
      const records: NasaItem[] = (payload.collection?.items ?? []).map((entry: any) => {
        const data = entry.data?.[0] ?? {};
        const preview = entry.links?.find((link: any) => link.render === "image")?.href;
        return {
          nasa_id: data.nasa_id ?? entry.href,
          title: data.title ?? "Untitled NASA archive image",
          date_created: data.date_created,
          center: data.center,
          photographer: data.photographer,
          secondary_creator: data.secondary_creator,
          description: data.description,
          keywords: data.keywords,
          preview,
          nasa_url: data.nasa_id ? `https://images.nasa.gov/details/${encodeURIComponent(data.nasa_id)}` : "https://images.nasa.gov/"
        };
      }).filter((record: NasaItem) => Boolean(record.preview));
      setItems(current => requestedPage === 1 ? records : [...current, ...records.filter(record => !current.some(existing => existing.nasa_id === record.nasa_id))]);
      setPage(requestedPage);
      setTotalHits(Number(payload.collection?.metadata?.total_hits ?? 0));
      if (!records.length && requestedPage === 1) setError("No previewable images were returned for this search. Try a broader object name.");
    } catch (cause) {
      if (requestedPage === 1) setItems([]);
      setError(cause instanceof Error ? cause.message : "Unable to reach NASA's image service.");
    } finally {
      setLoading(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void search(query);
  }

  return (
    <section className="nasa-gallery" aria-labelledby="nasa-gallery-title">
      <div className="nasa-gallery-heading">
        <div><label>PUBLIC ARCHIVE / NASA</label><h2 id="nasa-gallery-title">Look through the telescope</h2><p>Search NASA's image archive. Results retain their archive title and available creator or centre attribution.</p></div>
        <span className="nasa-gallery-mark"><ImageIcon size={21}/></span>
      </div>
      <form className="nasa-search-form" onSubmit={submit}>
        <Search size={17} aria-hidden="true"/>
        <input aria-label="Search NASA image archive" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search nebulae, galaxies, missions…" />
        <button type="submit" disabled={loading || !query.trim()}>{loading ? <LoaderCircle className="nasa-spinner" size={16}/> : "Search archive"}</button>
      </form>
      <div className="nasa-presets" aria-label="Suggested searches">{presets.map(term=><button type="button" key={term} onClick={()=>void search(term)} disabled={loading}>{term}</button>)}</div>
      {loading && <p className="nasa-gallery-status" role="status">Searching NASA's public image archive…</p>}
      {error && <p className="nasa-gallery-status nasa-gallery-error" role="status">{error}</p>}
      {!searched && <p className="nasa-gallery-status">Choose a suggested search or search for any astronomical subject.</p>}
      {items.length>0 && <p className="nasa-gallery-count" aria-live="polite">Showing {items.length}{totalHits ? " of " + totalHits.toLocaleString() : ""} archive images</p>}
      {items.length>0 && <div className="nasa-image-grid">{items.map(item=><article className="nasa-image-card" key={item.nasa_id}>
        <button type="button" className="nasa-image-preview nasa-image-open" onClick={()=>setSelectedItem(item)} aria-label={`View image: ${item.title}`}><img src={item.preview} alt={item.title} loading="lazy"/><span>VIEW IMAGE <ImageIcon size={13}/></span></button>
        <div className="nasa-image-copy"><h3>{item.title}</h3><p>{[item.center,item.photographer ?? item.secondary_creator,item.date_created?.slice(0,10)].filter(Boolean).join(" · ") || "Creator details not supplied in this record"}</p><a href={item.nasa_url} target="_blank" rel="noreferrer">NASA archive record <ArrowUpRight size={13}/></a>
        <details className="nasa-image-details"><summary>IMAGE DETAILS</summary>
          <dl>
            <div><dt>NASA ID</dt><dd>{item.nasa_id}</dd></div>
            {item.center && <div><dt>Centre</dt><dd>{item.center}</dd></div>}
            {item.photographer && <div><dt>Creator</dt><dd>{item.photographer}</dd></div>}
            {item.secondary_creator && <div><dt>Additional credit</dt><dd>{item.secondary_creator}</dd></div>}
            {item.date_created && <div><dt>Archive date</dt><dd>{item.date_created.slice(0,10)}</dd></div>}
            {item.keywords?.length ? <div><dt>Keywords</dt><dd>{item.keywords.slice(0,10).join(" · ")}</dd></div> : null}
          </dl>
          {item.description && <p className="nasa-image-description">{item.description}</p>}
        </details>
      </div>
      </article>)}</div>}
      {items.length>0 && items.length < totalHits && <div className="nasa-load-more-wrap"><button type="button" className="nasa-load-more" disabled={loading} onClick={()=>void search(query,page+1)}>{loading ? "Loading…" : "Load more archive images"}</button></div>}
      {selectedItem && <div className="nasa-viewer-backdrop" role="presentation" onClick={()=>setSelectedItem(null)}>
        <section className="nasa-viewer" role="dialog" aria-modal="true" aria-labelledby="nasa-viewer-title" onClick={event=>event.stopPropagation()}>
          <button type="button" className="nasa-viewer-close" onClick={()=>setSelectedItem(null)} aria-label="Close image viewer" autoFocus>×</button>
          <img className="nasa-viewer-image" src={selectedItem.preview} alt={selectedItem.title}/>
          <div className="nasa-viewer-copy"><label>NASA IMAGE ARCHIVE</label><h3 id="nasa-viewer-title">{selectedItem.title}</h3><p>{selectedItem.description || "The archive record does not include a description."}</p><small>{[selectedItem.center,selectedItem.photographer ?? selectedItem.secondary_creator,selectedItem.date_created?.slice(0,10)].filter(Boolean).join(" · ") || "Creator details not supplied"}</small><a href={selectedItem.nasa_url} target="_blank" rel="noreferrer">Open original NASA record <ArrowUpRight size={14}/></a></div>
        </section>
      </div>}
      <p className="nasa-gallery-footnote">Archive search results are not automatically verified matches for the selected catalogue object. Open each record to inspect its full description, creator, mission and usage notes. Some archive records may include third-party material; follow the credit and rights information on the source record.</p>
    </section>
  );
}
