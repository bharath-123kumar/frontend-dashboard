function StarRating({ rating }) {
  return (
    <span className="stars">
      {'★'.repeat(Math.round(rating))}{'☆'.repeat(5 - Math.round(rating))}
    </span>
  )
}

function EditIcon() {
  return (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  )
}

export default function ProductCard({ product, isAdmin, onEdit, onDelete }) {
  const stockStatus = product.stock > 20
    ? { label: `${product.stock} in stock`, cls: 'in-stock' }
    : product.stock > 0
    ? { label: `Only ${product.stock} left`, cls: 'low-stock' }
    : { label: 'Out of stock', cls: 'out-of-stock' }

  const handleEdit = (e) => {
    e.stopPropagation()
    onEdit()
  }

  const handleDelete = (e) => {
    e.stopPropagation()
    onDelete()
  }

  return (
    <article className="product-card" id={`product-${product.id}`}>
      {/* Image */}
      <div className="product-image-wrap">
        <img
          src={product.imageUrl || `https://via.placeholder.com/400x300?text=${encodeURIComponent(product.name)}`}
          alt={product.name}
          className="product-image"
          loading="lazy"
          onError={e => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&size=400&background=1e1e35&color=6366f1` }}
        />
        <div className="product-category-tag">{product.category}</div>

        {isAdmin && (
          <div className="admin-actions-overlay">
            <button
              className="action-icon-btn edit"
              onClick={handleEdit}
              id={`btn-edit-${product.id}`}
              title="Edit product"
              aria-label={`Edit ${product.name}`}
            >
              <EditIcon />
            </button>
            <button
              className="action-icon-btn delete"
              onClick={handleDelete}
              id={`btn-delete-${product.id}`}
              title="Delete product"
              aria-label={`Delete ${product.name}`}
            >
              <TrashIcon />
            </button>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="product-body">
        <div className="product-brand">{product.brand}</div>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-desc">{product.description}</p>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="product-rating">
            <StarRating rating={product.rating || 0} />
            <span>{product.rating?.toFixed(1)}</span>
            <span className="rating-count">({product.reviewCount?.toLocaleString()})</span>
          </div>
        </div>

        <div className="product-footer">
          <div className="product-price">${product.price?.toFixed(2)}</div>
          <div>
            <span className={`product-stock ${stockStatus.cls}`}>{stockStatus.label}</span>
          </div>
        </div>
      </div>
    </article>
  )
}
