const StatsCard = ({
  label,
  value,
  subtext,
  icon: Icon,
  iconBg = 'var(--color-primary-light)',
  iconColor = 'var(--color-primary)',
}) => {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-card-label">{label}</div>
        <div className="stat-card-value">{value}</div>
        {subtext && <div className="stat-card-sub">{subtext}</div>}
      </div>
      {Icon && (
        <div
          className="stat-card-icon"
          style={{ background: iconBg, color: iconColor }}
        >
          <Icon size={22} />
        </div>
      )}
    </div>
  );
};

export default StatsCard;
