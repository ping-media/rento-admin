export const filterOptions = (options, query, limit) => {
  const text = query.trim().toLowerCase();
  const matches = text
    ? options.filter((o) =>
        `${o.label} ${o.hint || ""}`.toLowerCase().includes(text),
      )
    : options;
  return matches.slice(0, limit);
};
