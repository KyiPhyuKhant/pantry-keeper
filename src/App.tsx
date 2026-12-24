import { useEffect, useState, type FormEvent } from 'react'
import PantryItemCard, { type PantryItem } from './components/PantryItemCard'
import './App.css'

const initialItems: PantryItem[] = [
  { id: 1, name: 'Fresh strawberries', emoji: '🍓', quantity: '1 box', location: 'Fridge', daysLeft: 1 },
  { id: 2, name: 'Baby spinach', emoji: '🥬', quantity: '1 bag', location: 'Fridge', daysLeft: 2 },
  { id: 3, name: 'Greek yogurt', emoji: '🥛', quantity: '2 cups', location: 'Fridge', daysLeft: 3 },
  { id: 4, name: 'Sourdough bread', emoji: '🍞', quantity: '1 loaf', location: 'Pantry', daysLeft: 3 },
  { id: 5, name: 'Brown rice', emoji: '🍚', quantity: '1 kg', location: 'Pantry', daysLeft: 90 },
  { id: 6, name: 'Frozen peas', emoji: '🫛', quantity: '1 bag', location: 'Freezer', daysLeft: 60 },
]
const initialShopping = [
  { id: 1, name: 'Eggs', detail: '6 pack', checked: false },
  { id: 2, name: 'Oat milk', detail: '1 carton', checked: false },
  { id: 3, name: 'Avocados', detail: '2 pieces', checked: true },
]
const locations = ['All', 'Fridge', 'Freezer', 'Pantry'] as const

function App() {
  const [items, setItems] = useState(initialItems)
  // const [shopping, setShopping] = useState(initialShopping)
  const [filter, setFilter] = useState<string>('All')
  const [showAll, setShowAll] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState('')
  const [consumed, setConsumed] = useState(0)
  const [newShoppingItem, setNewShoppingItem] = useState('')
  const [shopping, setShopping] = useState<typeof initialShopping>(() => {
    try {
      const saved = localStorage.getItem('shopping-list')
      return saved ? JSON.parse(saved) : initialShopping
    } catch {
      return initialShopping
    }
  })

  useEffect(() => {
  localStorage.setItem('shopping-list', JSON.stringify(shopping))
}, [shopping])

  // These values are calculated from state, so they stay in sync after an action.
  const expiringItems = items.filter((item) => item.daysLeft <= 3)
  const visibleItems = (showAll ? items : expiringItems).filter((item) => filter === 'All' || item.location === filter)
  const remainingShopping = shopping.filter((item) => !item.checked).length

  function consumeItem(id: number) {
    const item = items.find((item) => item.id === id)
    setItems((current) => current.filter((item) => item.id !== id))
    setConsumed((current) => current + 1)
    setMessage(`${item?.name} marked as used.`)
  }

  function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name')).trim()
    if (!name) return
    const item: PantryItem = {
      id: Date.now(), name, emoji: '🛒',
      quantity: String(form.get('quantity')).trim() || '1 item',
      location: form.get('location') as PantryItem['location'],
      daysLeft: Number(form.get('daysLeft')),
    }
    setItems((current) => [...current, item])
    setShowForm(false)
    setMessage(`${name} added to your pantry.`)
  }

  function addShoppingItem(event: FormEvent<HTMLFormElement>){
    event.preventDefault()
    
    const name = newShoppingItem.trim()
    if (!name) return

    setShopping((current) => [
      ...current,
      {
        id: Date.now(),
        name,
        detail: '',
        checked: false,
      },
    ])

    setNewShoppingItem('')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#">Pantry Keeper</a>
        <span className="header-label">My kitchen</span>
      </header>
      <main>
        <section className="welcome">
          <div><h1>Overview</h1><p>Your pantry at a glance.</p></div>
          <button className="primary" onClick={() => setShowForm(!showForm)} aria-expanded={showForm}>{showForm ? 'Cancel' : '+ Add item'}</button>
        </section>

        {showForm && <form className="add-form" onSubmit={addItem}>
          <h2>Add to your pantry</h2>
          <div className="form-fields">
            <label>Item name<input name="name" required maxLength={80} placeholder="e.g. Cherry tomatoes" autoFocus /></label>
            <label>Quantity<input name="quantity" placeholder="e.g. 1 box" maxLength={40} /></label>
            <label>Storage<select name="location"><option>Fridge</option><option>Freezer</option><option>Pantry</option></select></label>
            <label>Days until expiry<input name="daysLeft" type="number" min="0" max="3650" defaultValue="7" required /></label>
          </div><button className="primary" type="submit">Save item</button>
        </form>}
        {message && <div className="notice" role="status">{message}<button onClick={() => setMessage('')} aria-label="Dismiss notification">×</button></div>}

        <section className="stats" aria-label="Pantry overview">
          <div className="stat"><strong>{items.length}</strong><span>In pantry</span></div>
          <div className="stat"><strong>{expiringItems.length}</strong><span>Expiring soon</span></div>
          <div className="stat"><strong>{consumed}</strong><span>Used this session</span></div>
        </section>

        <div className="dashboard-grid">
          <section className="inventory" id="pantry">
            <div className="section-heading"><div><h2>{showAll ? 'Your pantry' : 'Expiring soon'} <span className="count">{showAll ? items.length : expiringItems.length}</span></h2></div><button className="text-button" onClick={() => setShowAll(!showAll)}>{showAll ? 'Expiring soon' : 'View all items'} </button></div>
            <div className="filters" aria-label="Filter by storage">{locations.map((location) => <button key={location} aria-pressed={filter === location} className={filter === location ? 'active' : ''} onClick={() => setFilter(location)}>{location === 'All' ? 'All locations' : location}</button>)}</div>
            <div className="food-list">{visibleItems.map((item) => <PantryItemCard key={item.id} item={item} onConsume={consumeItem} />)}{visibleItems.length === 0 && <p className="empty">No items here.</p>}</div>

          </section>

          <form onSubmit={addShoppingItem}>
            <input
              aria-label="Shopping item"
              placeholder="Add a shopping item"
              value={newShoppingItem}
              onChange={(event) => setNewShoppingItem(event.target.value)}
              required
            />
            <button type="submit">Add</button>
          </form>
          <aside>
            <section className="shopping-panel" id="shopping">
              <div className="section-heading"><h2>Shopping list</h2></div>
              <div className="shopping-list">{shopping.map((item) => <label className={`shopping-row ${item.checked ? 'checked' : ''}`} key={item.id}><input type="checkbox" checked={item.checked} onChange={() => setShopping((current) => current.map((entry) => entry.id === item.id ? { ...entry, checked: !entry.checked } : entry))} /><span>{item.name}<small>{item.detail}</small></span></label>)}</div>
              <div className="shopping-footer"><span>{remainingShopping} items to pick up</span></div>
            </section>

          </aside>
        </div>

      </main>

    </div>
  )
}
export default App
