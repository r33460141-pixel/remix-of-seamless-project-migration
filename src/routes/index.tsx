import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Seamless Project Migration — Multiplayer Escape Rooms" },
      { name: "description", content: "Team up online to escape. Classic Escape and Backrooms modes with live chat and movement." },
      { property: "og:title", content: "Seamless Project Migration" },
      { property: "og:description", content: "A multiplayer escape-room game with Classic Escape and Backrooms modes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const modes = [
  { name: "Classic Escape", text: "Locked rooms, hidden clues and a ticking clock. Solve puzzles together before time runs out." },
  { name: "Backrooms", text: "Endless yellow halls and buzzing lights. Stay close, keep talking, and find the way out." },
];

const features = [
  { title: "Online rooms", text: "Create a room and invite friends in seconds." },
  { title: "Live chat", text: "Share clues and plans while you play." },
  { title: "Real-time movement", text: "See every teammate move as it happens." },
];

function Index() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="mx-auto flex max-w-5xl flex-col items-center px-6 pt-28 pb-20 text-center">
        <span className="rounded-full border border-primary/40 px-4 py-1 text-xs uppercase tracking-[0.3em] text-primary">Multiplayer escape game</span>
        <h1 className="mt-8 font-display text-5xl font-bold leading-tight sm:text-7xl">
          Seamless Project <span className="text-primary">Migration</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">
          Gather your crew, enter the room, and find the exit — together, in real time.
        </p>
        <a href="#modes" className="mt-10 rounded-md bg-primary px-8 py-3 font-semibold text-primary-foreground shadow-glow transition hover:opacity-90">
          Choose a mode
        </a>
      </section>

      <section id="modes" className="mx-auto grid max-w-5xl gap-6 px-6 pb-20 md:grid-cols-2">
        {modes.map((m) => (
          <div key={m.name} className="rounded-xl border border-border bg-card p-8">
            <h2 className="font-display text-2xl font-bold text-primary">{m.name}</h2>
            <p className="mt-3 text-muted-foreground">{m.text}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto grid max-w-5xl gap-8 px-6 pb-24 sm:grid-cols-3">
        {features.map((f) => (
          <div key={f.title}>
            <h3 className="font-semibold">{f.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{f.text}</p>
          </div>
        ))}
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Seamless Project Migration
      </footer>
    </main>
  );
}
