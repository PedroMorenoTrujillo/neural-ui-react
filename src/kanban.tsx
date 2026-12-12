'use client';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export type TaskCard = { id: string; title: string; column: string };
export function Kanban({
  columns,
  ...state
}: State<readonly TaskCard[]> & { columns: readonly string[] }) {
  const [cards, set] = useValue<readonly TaskCard[]>(state, []);
  function move(id: string, column: string) {
    set(cards.map((c) => (c.id === id ? { ...c, column } : c)));
  }
  return (
    <div className="neu-kanban">
      {columns.map((col) => (
        <section
          className="neu-kanban__column"
          key={col}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            move(e.dataTransfer.getData('application/x-neu-card'), col);
          }}
        >
          <header className="neu-kanban__column-header">
            <strong className="neu-kanban__column-title">{col}</strong>
            <span className="neu-kanban__column-meta">
              {cards.filter((c) => c.column === col).length}
            </span>
          </header>
          <div className="neu-kanban__list">
            {cards
              .filter((c) => c.column === col)
              .map((c) => (
                <label
                  key={c.id}
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData('application/x-neu-card', c.id)
                  }
                  className="neu-kanban__card neu-stack"
                >
                  {c.title}
                  <select
                    className="neu-control"
                    value={col}
                    onChange={(e) => move(c.id, e.target.value)}
                  >
                    {columns.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
