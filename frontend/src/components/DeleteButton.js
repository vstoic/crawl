import React, { useState } from "react";
import { errorsFrom } from "../util/api";

// Asks once more before deleting, because there is no way to undo it.
const DeleteButton = ({ what, onDelete }) => {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  if (!asking) return <button className="button button-quiet" onClick={() => setAsking(true)}>Delete</button>;
  const confirm = async () => {
    try {
      await onDelete();
    } catch (err) {
      setError(errorsFrom(err).form);
    }
  };
  return (
    <span className="confirm" role="group" aria-label={`Delete this ${what}?`}>
      <span>Delete this {what} for good?</span>
      <button className="button button-danger" onClick={confirm}>Delete {what}</button>
      <button className="button button-quiet" onClick={() => setAsking(false)}>Keep it</button>
      {error && <span className="error" role="alert">{error}</span>}
    </span>
  );
};

export default DeleteButton;
