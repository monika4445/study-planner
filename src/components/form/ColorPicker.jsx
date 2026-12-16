export function ColorPicker({ form, name, label, colors }) {
  const { value } = form.field(name)
  return (
    <fieldset className="field color-picker">
      <legend className="field__label">{label}</legend>
      <div className="color-picker__options">
        {colors.map((color) => (
          <label key={color.value} className="color-picker__option" style={{ '--swatch': color.value }}>
            <input
              type="radio"
              name={name}
              value={color.value}
              checked={value === color.value}
              onChange={() => form.setValue(name, color.value)}
            />
            <span className="color-picker__swatch" aria-hidden="true" />
            <span className="color-picker__name">{color.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
