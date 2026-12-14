import { CONTENT_DISCLAIMER, TOOL_CONTENT } from '../../seo/toolContent';

// Renders the same explainer copy that seoPlugin.ts bakes into each tool
// page's prerendered HTML, so it stays in the DOM after the app mounts
// (Google indexes the rendered page) and is visible to every visitor.
export default function SeoExplainer({ page, selectedId }: { page: string; selectedId?: number | string | null }) {
  const c = TOOL_CONTENT[page === 'guidance-info' ? `guidance-info:${selectedId ?? ''}` : page];
  if (!c) return null;
  return (
    <section
      aria-label="About this tool"
      style={{ maxWidth: 820, margin: '0 auto', padding: '40px 20px 56px', color: 'var(--text-secondary)', lineHeight: 1.7 }}
    >
      {c.about.map((p, i) => <p key={i}>{p}</p>)}
      <h2 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', margin: '24px 0 8px' }}>What you will see</h2>
      <ul>{c.shows.map(x => <li key={x}>{x}</li>)}</ul>
      {c.faq && (
        <>
          <h2 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', margin: '24px 0 8px' }}>Frequently asked questions</h2>
          {c.faq.map(f => (
            <div key={f.q}>
              <h3 style={{ color: 'var(--text-primary)', fontSize: '1.05rem', margin: '16px 0 4px' }}>{f.q}</h3>
              <p>{f.a}</p>
            </div>
          ))}
        </>
      )}
      {c.links && (
        <>
          <h2 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', margin: '24px 0 8px' }}>{c.links[0].heading}</h2>
          <p>{c.links.map((l, i) => (<span key={l.href}>{i > 0 && ' · '}<a href={l.href} style={{ color: 'inherit' }}>{l.label}</a></span>))}</p>
        </>
      )}
      <p><small>{CONTENT_DISCLAIMER}</small></p>
    </section>
  );
}
