import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import * as api from "../util/api";

const when = (date) => new Date(date).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

const CommentForm = ({ start = "", label, onSave, onCancel }) => {
  const [body, setBody] = useState(start);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSave(body.trim());
      setBody("");
    } catch (err) {
      const errors = api.errorsFrom(err);
      setError(errors.body || errors.form || "Your comment was not saved. Try again.");
    }
    setBusy(false);
  };
  return (
    <form className="comment-form" onSubmit={submit}>
      <textarea aria-label={label} placeholder="Been on this one? Say how it went." rows="3" required minLength="5" maxLength="140" value={body} onChange={(e) => setBody(e.target.value)} />
      <div className="actions">
        <button className="button" disabled={busy}>{onCancel ? "Save" : "Post comment"}</button>
        {onCancel && <button type="button" className="button button-quiet" onClick={onCancel}>Cancel</button>}
        <span className="muted">{140 - body.length} characters left</span>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
};

const Comments = ({ crawlId }) => {
  const user = useSelector((state) => state.user);
  const users = useSelector((state) => state.users);
  const [comments, setComments] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    setComments(null);
    api.getComments(crawlId)
      .then((list) => current && setComments(list))
      .catch(() => { if (current) { setComments([]); setError("Comments didn't load. Refresh to try again."); } });
    return () => { current = false; };
  }, [crawlId]);

  const add = async (body) => {
    const comment = await api.addComment({ body, crawl_id: crawlId, user_id: user.id });
    setComments((list) => [comment, ...list]);
  };
  const edit = async (body) => {
    const saved = await api.updateComment({ ...comments.find((c) => c._id === editing), body });
    setComments((list) => list.map((c) => (c._id === saved._id ? saved : c)));
    setEditing(null);
  };
  const remove = async (id) => {
    setError("");
    try {
      await api.deleteComment(id);
      setComments((list) => list.filter((c) => c._id !== id));
    } catch (err) {
      setError(api.errorsFrom(err).form);
    }
  };

  return (
    <section className="comments">
      <h2>Comments</h2>
      {user
        ? <CommentForm label="Add a comment" onSave={add} />
        : <p><Link to={{ pathname: "/login", state: { from: `/crawl/${crawlId}` } }}>Log in</Link> to add a comment.</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {comments?.length === 0 && !error && <p className="muted">No comments yet.</p>}
      <ul>
        {comments?.map((comment) => (
          <li key={comment._id} className="comment">
            <p className="comment-head">
              <Link to={`/users/${comment.user_id}`}>{users[comment.user_id]?.username || "Former member"}</Link>
              <span className="muted">{when(comment.createdAt)}</span>
            </p>
            {editing === comment._id
              ? <CommentForm start={comment.body} label="Edit your comment" onSave={edit} onCancel={() => setEditing(null)} />
              : <p>{comment.body}</p>}
            {user?.id === comment.user_id && editing !== comment._id && (
              <p className="comment-actions">
                <button className="text-button" onClick={() => setEditing(comment._id)}>Edit</button>
                <button className="text-button" onClick={() => remove(comment._id)}>Delete</button>
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Comments;
