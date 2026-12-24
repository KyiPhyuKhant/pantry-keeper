export type PantryItem = {
  id: number
  name: string
  emoji: string
  quantity: string
  location: 'Fridge' | 'Freezer' | 'Pantry'
  daysLeft: number
}

type PantryItemCardProps = {
  item: PantryItem
  onConsume: (id: number) => void
}

export default function PantryItemCard({ item, onConsume }: PantryItemCardProps) {
  const expiration = item.daysLeft < 0 ? 'Expired' : item.daysLeft === 0 ? 'Use today' : `${item.daysLeft} days left`

  return (
    <article className="food-card">
      <span className="food-emoji" aria-hidden="true">{item.emoji}</span>
      <div className="food-details">
        <h3>{item.name}</h3>
        <p>{item.quantity} <span>·</span> {item.location}</p>
        <span className={`expiry ${item.daysLeft <= 1 ? 'urgent' : ''}`}>{expiration}</span>
      </div>
      <button className="use-button" onClick={() => onConsume(item.id)} aria-label={`Mark ${item.name} as used`}>Used <span aria-hidden="true">✓</span></button>
    </article>
  )
}
