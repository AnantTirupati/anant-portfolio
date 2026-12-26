import { path } from "@/lib/extras";
import { site } from "@/lib/site";

/** Education and work, newest first. */
export function Path() {
  const linkedin = site.socials.find((s) => s.label === "LinkedIn")!.href;
  return (
    <section id="path" className="dk-merged" aria-labelledby="path-title">
      <div>
        <h2 id="path-title">Work and study</h2>
        <p>I graduate in 2028. Open to internships and freelance builds until then.</p>
        <a className="dk-all" href={linkedin} target="_blank" rel="noopener noreferrer">
          See it on LinkedIn
        </a>
      </div>
      <ul className="dk-rows">
        {path.map((x) => {
          const body = (
            <>
              <strong>{x.what}</strong>
              <span>{x.when}</span>
              <span>{x.about}</span>
            </>
          );
          return (
            <li key={x.what}>
              {"href" in x ? (
                <a href={x.href} target="_blank" rel="noopener noreferrer">
                  {body}
                </a>
              ) : (
                <div className="dk-row">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
