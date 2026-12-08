export default function SectionHeader({ id, title, description, code, children }) {
  return (
    <header className="panel-heading">
      {code && <p className="question-code">{code}</p>}
      <h2 id={id}>{title}</h2>
      {description && <p className="panel-description">{description}</p>}
      {children}
    </header>
  )
}
