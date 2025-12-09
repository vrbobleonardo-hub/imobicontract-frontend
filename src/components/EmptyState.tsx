type EmptyStateProps = {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: string;
};

const EmptyState = ({ title, description, actionLabel, onAction, icon = '📄' }: EmptyStateProps) => (
  <div className="empty-state card soft">
    <div className="empty-icon" aria-hidden>
      {icon}
    </div>
    <div>
      <h3 className="text-heading" style={{ margin: 0 }}>{title}</h3>
      <p className="text-muted" style={{ marginTop: 4 }}>
        {description}
      </p>
    </div>
    {actionLabel && onAction && (
      <div style={{ marginTop: 12 }}>
        <button className="btn primary" onClick={onAction}>
          {actionLabel}
        </button>
      </div>
    )}
  </div>
);

export default EmptyState;
