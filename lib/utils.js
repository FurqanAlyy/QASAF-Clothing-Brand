export function successResponse(data, status = 200) {
  return Response.json({ success: true, ...data }, { status })
}

export function errorResponse(message, status = 400) {
  return Response.json({ success: false, message }, { status })
}

export function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim()
}

export function formatPrice(amount) {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 0,
  }).format(amount)
}

export function paginate(query, page = 1, limit = 12) {
  const skip = (page - 1) * limit
  return query.skip(skip).limit(limit)
}
