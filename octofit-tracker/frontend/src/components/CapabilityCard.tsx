import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { getJson } from '../api/client.js';

type Props = {
  title: string;
  description: string;
  path: string;
  emptyText: string;
  getItems: (payload: unknown) => unknown[];
  renderItem: (item: unknown, index: number) => ReactNode;
};

export function CapabilityCard({ title, description, path, emptyText, getItems, renderItem }: Props) {
  const [items, setItems] = useState<unknown[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getJson(path)
      .then((payload) => {
        if (active) setItems(getItems(payload));
      })
      .catch((requestError: unknown) => {
        if (active) {
          const message = requestError instanceof Error ? requestError.message : 'Unknown error';
          setError(`Unable to load ${title.toLowerCase()}: ${message}`);
        }
      });

    return () => {
      active = false;
    };
  }, [path, title]);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {items === null && !error && <p role="status">Loading {title.toLowerCase()}...</p>}
        {error && <p role="alert" className="alert alert-danger mb-0">{error}</p>}
        {items !== null && items.length === 0 && <p>{emptyText}</p>}
        {items !== null && items.length > 0 && (
          <ul className="list-group">
            {items.map((item, index) => (
              <li className="list-group-item" key={index}>{renderItem(item, index)}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
