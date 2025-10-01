import React, { useState, useEffect } from 'react'
import './App.css'

interface Rating {
  rate: number
  count: number
}

interface Product {
  id: number
  title: string
  price: number
  description: string
  category: string
  image: string
  rating: Rating
}

function App() {
  // Controle de tela
  const [view, setView] = useState<'catalog' | 'details' | 'login' | 'cart'>('login')

  // Produtos e selecionado
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  // Login e carrinho
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [cart, setCart] = useState<Product[]>([])

  // Form login
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  // Busca produtos no catálogo
  useEffect(() => {
    if (view === 'catalog') {
      fetch('https://fakestoreapi.com/products')
        .then(res => res.json())
        .then((data: Product[]) => setProducts(data))
        .catch(console.error)
    }
  }, [view])

  // Login fake
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (username.trim() && password.trim()) {
      setIsLoggedIn(true)
      setView('catalog')
    } else {
      alert('Preencha usuário e senha')
    }
  }

  // Abrir detalhes do produto
  const openDetails = (p: Product) => {
    setSelectedProduct(p)
    setView('details')
  }

  // Adicionar produto ao carrinho (sem duplicar)
  const addToCart = (p: Product) => {
    setCart(prev => {
      if (prev.find(item => item.id === p.id)) return prev
      return [...prev, p]
    })
  }

  // Abrir carrinho (checa login)
  const openCart = () => {
    if (!isLoggedIn) {
      alert('Faça login para ver o carrinho')
      setView('login')
      return
    }
    setView('cart')
  }

  // Logout simples
  const logout = () => {
    setIsLoggedIn(false)
    setCart([])
    setUsername('')
    setPassword('')
    setView('login')
  }

  // Telas
  if (view === 'login') {
    return (
      <main>
        <h1>Login</h1>
        <form onSubmit={handleLogin}>
          <label htmlFor="username">Usuário</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            autoComplete="username"
          />
          <label htmlFor="password">Senha</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="current-password"
          />
          <button type="submit">Entrar</button>
        </form>
      </main>
    )
  }

  if (view === 'catalog') {
    return (
      <main>
        <header>
          <div>Bem-vindo, {username}!</div>
          <div>
            <button onClick={openCart}>Carrinho ({cart.length})</button>
            <button onClick={logout}>Sair</button>
          </div>
        </header>
        <h1>Catálogo de Produtos</h1>
        <div className="catalog-grid">
          {products.map(p => (
            <div className="product-card" key={p.id}>
              <div className="clickable" onClick={() => openDetails(p)}>
                <img src={p.image} alt={p.title} />
                <h2>{p.title}</h2>
              </div>
              <p><b>R$ {p.price.toFixed(2)}</b></p>
              <p>Avaliação: {p.rating.rate.toFixed(1)}⭐ ({p.rating.count})</p>
              <button onClick={() => addToCart(p)}>Adicionar ao carrinho</button>
            </div>
          ))}
        </div>
      </main>
    )
  }

  if (view === 'details' && selectedProduct) {
    return (
      <main>
        <button className="button-back" onClick={() => setView('catalog')}>← Voltar</button>
        <div className="product-card" style={{ maxWidth: 600, margin: '0 auto' }}>
          <img src={selectedProduct.image} alt={selectedProduct.title} />
          <h1>{selectedProduct.title}</h1>
          <p><b>Preço:</b> R$ {selectedProduct.price.toFixed(2)}</p>
          <p><b>Categoria:</b> {selectedProduct.category}</p>
          <p><b>Descrição:</b> {selectedProduct.description}</p>
          <p>
            <b>Avaliação:</b> {selectedProduct.rating.rate.toFixed(1)}⭐ ({selectedProduct.rating.count} usuários)
          </p>
          {!cart.find(item => item.id === selectedProduct.id) && (
            <button onClick={() => addToCart(selectedProduct)}>Adicionar ao carrinho</button>
          )}
          <button onClick={openCart} style={{ marginLeft: 10 }}>
            Ver carrinho ({cart.length})
          </button>
        </div>
      </main>
    )
  }

  if (view === 'cart') {
    return (
      <main>
        <header>
          <div>Bem-vindo, {username}!</div>
          <div>
            <button onClick={() => setView('catalog')}>Catálogo</button>
            <button onClick={logout}>Sair</button>
          </div>
        </header>
        <h1>Meu Carrinho</h1>
        {cart.length === 0 ? (
          <p>Seu carrinho está vazio.</p>
        ) : (
          <div className="cart-grid">
            {cart.map(p => (
              <div className="product-card" key={p.id}>
                <div className="clickable" onClick={() => openDetails(p)}>
                  <img src={p.image} alt={p.title} />
                  <h2>{p.title}</h2>
                </div>
                <p><b>R$ {p.price.toFixed(2)}</b></p>
                <p>Avaliação: {p.rating.rate.toFixed(1)}⭐ ({p.rating.count})</p>
              </div>
            ))}
          </div>
        )}
      </main>
    )
  }

  return null
}

export default App
