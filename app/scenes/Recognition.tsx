import { awards, certifications, degrees } from "../lib/content";

export default function Recognition() {
  const first = degrees.find((d) => d.gpa);
  return (
    <section id="education" className="recog wrap">
      <h2>Education and recognition</h2>
      <div className="recog-grid">
        {first && (
          <div className="recog-gpa">
            <p className="gpa-n">{first.gpa!.split(" ")[0]}</p>
            <p className="gpa-l">{first.gpa!.match(/\((.+)\)/)?.[1]}, overall GPA</p>
            <p>{first.degree}, {first.institution}</p>
            {first.highlights && <p>{first.highlights}</p>}
          </div>
        )}
        <div className="recog-lists">
          {degrees.filter((d) => d !== first).map((d) => (
            <div key={d.degree} className="recog-row"><h3>{d.degree}</h3><p>{d.institution}</p><span>{d.period}</span></div>
          ))}
          {certifications.map((c) => (
            <div key={c.name} className="recog-row"><h3>{c.name}</h3><p>Certificate, {c.issuer}</p><span>{c.date}</span></div>
          ))}
          {awards.map((a) => (
            <div key={a.name} className="recog-row"><h3>{a.name}</h3><p>{a.issuer}. {a.description}</p><span>{a.date}</span></div>
          ))}
        </div>
      </div>
    </section>
  );
}
