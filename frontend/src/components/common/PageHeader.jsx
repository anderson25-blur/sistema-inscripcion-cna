export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="mb-1 flex flex-col gap-5 border-b border-[#DCD1C5] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? <p className="admin-kicker mb-2">{eyebrow}</p> : null}
        <h1 className="page-title">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-sm leading-6 text-[#81756C]">{description}</p> : null}
      </div>
      {actions ? <div className="page-actions">{actions}</div> : null}
    </div>
  );
}
