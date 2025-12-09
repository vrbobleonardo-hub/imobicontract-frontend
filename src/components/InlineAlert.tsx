type InlineAlertProps = {
  type?: 'success' | 'error' | 'info' | 'warning';
  title?: string;
  message: string;
};

const InlineAlert = ({ type = 'info', title, message }: InlineAlertProps) => (
  <div className={`inline-alert ${type}`}>
    <div className="inline-alert__icon" aria-hidden>
      {type === 'success' ? '✔' : type === 'error' ? '⚠' : type === 'warning' ? '!' : 'ℹ'}
    </div>
    <div>
      {title && <strong style={{ display: 'block', marginBottom: 2 }}>{title}</strong>}
      <span className="muted" style={{ color: 'inherit' }}>
        {message}
      </span>
    </div>
  </div>
);

export default InlineAlert;
