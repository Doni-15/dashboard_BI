export default function SectionHeader({ id, title, description, code, children }) {
  return (
    <header className="panel-heading">
      <div className="panel-heading-row">
        <h2 id={id}>{title}</h2>
        {code && <span className="question-code">{code}</span>}
      </div>
      {description && <p className="panel-description">{description}</p>}
      {children}
    </header>
  )
}
