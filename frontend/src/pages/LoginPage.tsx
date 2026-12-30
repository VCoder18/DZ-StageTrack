import { Link } from "react-router-dom";

export default function LoginPage() {
  return (
    <div>
      <p className="text-sm font-medium text-muted-foreground">Sign in</p>
      <h1 className="mt-1 text-[35px] font-bold leading-10 tracking-[-0.01em] text-foreground">
        Welcome back
      </h1>
      <p className="mt-2 text-base leading-relaxed text-muted-foreground">
        Access your StageTrack space.
      </p>

      <div className="mt-8 rounded-xl border border-dashed border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
        The sign-in form will be wired up here.
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don&apos;t have an account yet?{" "}
        <Link
          to="/register"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
