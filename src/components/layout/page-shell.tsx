import { Nav } from "./nav";

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-obsidian">
      <Nav />
      <main className="pt-14">{children}</main>
    </div>
  );
}
