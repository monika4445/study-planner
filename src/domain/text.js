export function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

export function matchesQuery(query, ...fields) {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  return fields.some((field) =>
    String(field ?? '')
      .toLowerCase()
      .includes(needle),
  )
}
