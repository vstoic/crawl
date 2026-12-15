import React from "react";

// A label, its input, an optional hint and its error, wired together for screen readers.
const Field = ({ id, label, hint, error, children }) => (
  <div className="field">
    <label htmlFor={id}>{label}</label>
    {React.cloneElement(children, { id, "aria-invalid": !!error, "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined })}
    {hint && !error && <p className="muted" id={`${id}-hint`}>{hint}</p>}
    {error && <p className="error" id={`${id}-error`} role="alert">{error}</p>}
  </div>
);

export default Field;
