import React, { useState, useEffect, createContext, useReducer, useContext } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import './App.css';

const CartContext = createContext();

const initialState = { cart: [] };

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD':
      const existing = state.cart.find(item => item.id === action.payload.id);
      if (existing) {
        return {
          cart: state.cart.map(item =>
            item.id === action.payload.id ? { ...item, qty: item.qty + 1 } : item
          )
        };
      }
      return { cart: [...state.cart, { ...action.payload, qty: 1 }] };
    case 'REMOVE':
      return { cart: state.cart.filter(item => item.id !== action.payload.id) };
    case 'UPDATE_QTY':
      return {
        cart: state.cart.map(item =>
          item.id === action.payload.id ? { ...item, qty: action.payload.qty } : item
        )
      };
    default:
      return state;
  }
}

const Navbar = () => {
  const { state } = useContext(CartContext);
  const totalItems = state.cart.reduce((acc, item) => acc + item.qty, 0);

  return (
    <nav className="navbar">
      <Link to="/" className="logo">TechStore</Link>
      <Link to="/cart" className="cart-link">
        Cart <span className="badge">{totalItems}</span>
      </Link>
    </nav>
  );
};

const Home = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const { dispatch } = useContext(CartContext);

  useEffect(() => {
    fetch('https://fakestoreapi.com/products')
      .then(res => res.json())
      .then(data => setProducts(data));
  }, []);

  const filteredProducts = products.filter(product => {
    const matchSearch = product.title.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === 'all' || product.category === category;
    return matchSearch && matchCategory;
  });

  return (
    <div className="home">
      <div className="filters">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All Categories</option>
          <option value="electronics">Electronics</option>
          <option value="jewelery">Jewelery</option>
          <option value="men's clothing">Men's Clothing</option>
          <option value="women's clothing">Women's Clothing</option>
        </select>
      </div>

      <div className="product-grid">
        {filteredProducts.map(product => (
          <div className="card" key={product.id}>
            <img src={product.image} alt={product.title} />
            <div className="card-info">
              <h4>{product.title.substring(0, 30)}...</h4>
              <p>${product.price}</p>
              <button onClick={() => dispatch({ type: 'ADD', payload: product })}>
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Cart = () => {
  const { state, dispatch } = useContext(CartContext);

  const totalAmount = state.cart.reduce((acc, item) => acc + (item.price * item.qty), 0);

  if (state.cart.length === 0) {
    return <div className="empty-cart"><h2>Your cart is empty</h2></div>;
  }

  return (
    <div className="cart-page">
      <h2>Shopping Cart</h2>
      <div className="cart-items">
        {state.cart.map(item => (
          <div className="cart-item" key={item.id}>
            <img src={item.image} alt={item.title} />
            <div className="item-details">
              <h4>{item.title}</h4>
              <p>${item.price}</p>
            </div>
            <div className="qty-controls">
              <button 
                onClick={() => dispatch({ type: 'UPDATE_QTY', payload: { id: item.id, qty: item.qty - 1 } })}
                disabled={item.qty <= 1}
              >
                -
              </button>
              <span>{item.qty}</span>
              <button onClick={() => dispatch({ type: 'UPDATE_QTY', payload: { id: item.id, qty: item.qty + 1 } })}>
                +
              </button>
            </div>
            <button className="remove-btn" onClick={() => dispatch({ type: 'REMOVE', payload: item })}>
              Remove
            </button>
          </div>
        ))}
      </div>
      <div className="cart-summary">
        <h3>Total: ${totalAmount.toFixed(2)}</h3>
        <button className="checkout-btn">Proceed to Checkout</button>
      </div>
    </div>
  );
};

const App = () => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  return (
    <CartContext.Provider value={{ state, dispatch }}>
      <BrowserRouter>
        <div className="app">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/cart" element={<Cart />} />
          </Routes>
        </div>
      </BrowserRouter>
    </CartContext.Provider>
  );
};

export default App;