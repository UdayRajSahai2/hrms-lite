export default function Card({ title, children, className = '' }) {
  return (
    <section className={`bg-white rounded-xl shadow-soft border border-slate-100 overflow-hidden animate-fade-in ${className}`} aria-labelledby={title ? 'card-title' : undefined}>
      {title && (
        <h2 id="card-title" className="px-4 sm:px-6 py-4 border-b border-slate-100 font-semibold text-slate-900">
          {title}
        </h2>
      )}
      <div className="p-4 sm:p-6">{children}</div>
    </section>
  )
}
