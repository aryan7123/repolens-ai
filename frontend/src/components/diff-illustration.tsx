// A code diff where the risky line gets highlighted, then the logo "inspects" it.
export default function DiffIllustration() {
  const mono = { fontFamily: "ui-monospace, Menlo, monospace", fontSize: 13 };
  return (
    <svg viewBox="0 0 480 300" role="img" aria-label="A code diff with one risky line highlighted" className="w-full max-w-md mt-5">
      <rect x="8" y="8" width="420" height="250" fill="var(--card)" stroke="#16161D" strokeWidth="3" />
      <rect x="8" y="8" width="420" height="34" fill="#16161D" />
      <circle cx="28" cy="25" r="5" fill="#FFE14D" />
      <text x="44" y="30" fill="#F2F2EE" style={mono}>api/users.py</text>

      <rect className="sweep" x="20" y="96" width="396" height="26" fill="#FFE14D" />
      <text x="28" y="76" fill="var(--card-foreground)" style={mono}>def search(name):</text>
      <text x="28" y="114" fill="#16161D" style={mono}>{'  q = f"SELECT * FROM users WHERE name=\'{name}\'"'}</text>
      <text x="28" y="152" fill="var(--card-foreground)" style={mono}>  return db.execute(q)</text>
      <text x="28" y="190" fill="var(--muted-foreground)" style={mono}>  # TODO: paginate</text>

      <g className="pop">
        <rect x="24" y="214" width="190" height="30" fill="#C42B1C" stroke="#16161D" strokeWidth="2" />
        <text x="36" y="234" fill="#fff" style={mono}>high risk · line 2</text>
      </g>
      <image className="pop" href="/logo.png" x="300" y="150" width="170" height="170" />
    </svg>
  );
}
