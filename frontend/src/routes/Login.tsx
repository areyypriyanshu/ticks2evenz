import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { z } from "zod";
import { apiFetch, ApiError } from "../lib/api";
import { setStoredUser, setToken } from "../lib/auth";
import type { AuthResponse } from "../lib/types";
import { FieldError } from "../components/FieldError";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

const inputClass =
  "w-full rounded-md border border-neutral/30 bg-white px-3 py-2 text-neutral focus:border-accent focus:outline-2 focus:outline-accent";

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const errors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = String(issue.path[0]);
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const { user, token } = await apiFetch<AuthResponse>("/auth/login", {
        method: "POST",
        body: result.data,
      });
      setToken(token);
      setStoredUser(user);
      navigate("/", { replace: true });
    } catch (err) {
      // No hint which of the two was wrong.
      if (err instanceof ApiError && err.status === 401) {
        setFormError("Invalid email or password");
      } else if (err instanceof ApiError && err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      } else if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError("Could not reach the server, try again");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="text-2xl font-semibold text-neutral">Log in</h1>
      <p className="mt-1 text-sm text-neutral/70">
        No account yet?{" "}
        <Link to="/register" className="font-medium text-accent underline">
          Register
        </Link>
      </p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-neutral">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
          <FieldError message={fieldErrors.email} />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-neutral">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
          <FieldError message={fieldErrors.password} />
        </div>
        {formError && (
          <p className="text-sm text-danger" role="alert">
            {formError}
          </p>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-md bg-accent px-4 py-2 font-medium text-white hover:bg-accent/90 focus:outline-2 focus:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Logging in…" : "Log in"}
        </button>
      </form>
    </main>
  );
}
