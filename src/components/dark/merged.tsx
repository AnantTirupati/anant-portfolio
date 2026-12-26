import { merged, mergedAll } from "@/lib/extras";

/** Pull requests other maintainers accepted. Each row opens the real one. */
export function Merged() {
  return (
    <section id="open-source" className="dk-merged" aria-labelledby="merged-title">
      <div>
        <h2 id="merged-title">Merged into other people’s projects</h2>
        <p>TermUI is a framework for building terminal apps. StorySparkAI writes story variations from one prompt. Both are open source.</p>
        <a className="dk-all" href={mergedAll} target="_blank" rel="noopener noreferrer">
          Check them on GitHub
        </a>
      </div>
      <ul className="dk-rows">
        {merged.map((m) => (
          <li key={m.href}>
            <a href={m.href} target="_blank" rel="noopener noreferrer">
              <strong>{m.what}</strong>
              <span>
                {m.project}, {m.when}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
