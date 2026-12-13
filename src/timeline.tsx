export function Timeline({
  items,
}: {
  items: readonly {
    id: string;
    title: string;
    time: string;
    description?: import('react').ReactNode;
  }[];
}) {
  return (
    <ol className="neu-timeline">
      {items.map((item, i) => (
        <li className="neu-timeline__item" key={item.id}>
          <div className="neu-timeline__axis">
            <span className="neu-timeline__dot" />
            {i + 1 < items.length && <span className="neu-timeline__line" />}
          </div>
          <div className="neu-timeline__content">
            <div className="neu-timeline__header">
              <strong className="neu-timeline__title">{item.title}</strong>
              <time className="neu-timeline__time">{item.time}</time>
            </div>
            {item.description}
          </div>
        </li>
      ))}
    </ol>
  );
}
