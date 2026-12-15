import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { login, signup } from "../store/store";
import { errorsFrom } from "../util/api";
import { useTitle } from "../util/helpers";
import Field from "./Field";

// A shared account for looking around. It is meant to be public.
const DEMO = { email: "demo@appacademy.com", password: "howsthecodelooking?" };

const useForm = (blank, action) => {
  const dispatch = useDispatch();
  const [values, setValues] = useState(blank);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const send = async (details) => {
    setBusy(true);
    setErrors({});
    try {
      await dispatch(action(details)); // Once signed in, the page moves on by itself.
    } catch (err) {
      setErrors(errorsFrom(err));
      setBusy(false);
    }
  };
  const input = (name) => ({ value: values[name], onChange: (e) => {
    setValues({ ...values, [name]: e.target.value });
    setErrors({ ...errors, [name]: undefined });
  } });
  return { errors, busy, send, input, submit: (e) => { e.preventDefault(); send(values); } };
};

const Frame = ({ title, children }) => (
  <div className="page session">
    <img src="snail_logo.png" alt="" width="72" height="72" />
    <h1>{title}</h1>
    {children}
  </div>
);

export const Login = () => {
  useTitle("Log in");
  const { state } = useLocation();
  const { errors, busy, send, submit, input } = useForm({ email: "", password: "" }, login);
  return (
    <Frame title="Log in">
      <form onSubmit={submit} noValidate>
        <Field id="email" label="Email" error={errors.email}><input type="email" autoComplete="email" {...input("email")} /></Field>
        <Field id="password" label="Password" error={errors.password}><input type="password" autoComplete="current-password" {...input("password")} /></Field>
        {errors.form && <p className="error" role="alert">{errors.form}</p>}
        <button className="button" disabled={busy}>Log in</button>
        <button type="button" className="button button-quiet" disabled={busy} onClick={() => send({ ...DEMO })}>Look around with the demo account</button>
      </form>
      <p>New to Crawl? <Link to={{ pathname: "/signup", state }}>Sign up</Link></p>
    </Frame>
  );
};

export const Signup = () => {
  useTitle("Sign up");
  const { state } = useLocation();
  const { errors, busy, submit, input } = useForm({ username: "", email: "", password: "", password2: "" }, signup);
  return (
    <Frame title="Sign up">
      <form onSubmit={submit} noValidate>
        <Field id="username" label="Username" hint="Other people can see this" error={errors.username}><input autoComplete="username" {...input("username")} /></Field>
        <Field id="email" label="Email" hint="Only used to log in, never shown" error={errors.email}><input type="email" autoComplete="email" {...input("email")} /></Field>
        <Field id="password" label="Password" hint="Between 6 and 30 characters" error={errors.password}><input type="password" autoComplete="new-password" {...input("password")} /></Field>
        <Field id="password2" label="Password again" error={errors.password2}><input type="password" autoComplete="new-password" {...input("password2")} /></Field>
        {errors.form && <p className="error" role="alert">{errors.form}</p>}
        <button className="button" disabled={busy}>Sign up</button>
      </form>
      <p>Already have an account? <Link to={{ pathname: "/login", state }}>Log in</Link></p>
    </Frame>
  );
};
