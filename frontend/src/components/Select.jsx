export default function Select({ label, items, value, onChange, text = (i) => i.name, placeholder = 'Select', disabledText }) {
  const isDisabled = !items || items.length === 0;
  return (
    <div className="select-group">
      <label className="select-label">
        <span className="select-title">{label}</span>
        <select
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          disabled={isDisabled}
          className={`select-input ${isDisabled ? 'disabled' : ''}`}
        >
          <option value="">{disabledText && isDisabled ? disabledText : placeholder}</option>
          {items.map((i) => (
            <option key={i._id} value={i._id}>{text(i)}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
