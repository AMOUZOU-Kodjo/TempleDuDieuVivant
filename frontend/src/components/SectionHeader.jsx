export default function SectionHeader({ badge, title, subtitle, actions = null }) {
  return (
    <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        {badge && <span className="badge-soft">{badge}</span>}
        <h2 className="section-title mt-3 text-3xl">{title}</h2>
        {subtitle && <p className="section-subtitle">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}
