export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-card sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div>
        {eyebrow ? <p className="kicker">{eyebrow}</p> : null}
        <h1 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">{title}</h1>
        {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2.5">{actions}</div> : null}
    </div>
  );
}
