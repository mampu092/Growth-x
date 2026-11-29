export default function Done({ title, children, actions }) {
  return (
    <div className="done show">
      <div className="tick"><svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#fff" strokeWidth="3"><path d="M7 15l6 6 10-12" /></svg></div>
      <h4>{title}</h4>
      <p>{children}</p>
      {actions && <div className="done-acts">{actions}</div>}
    </div>
  );
}
