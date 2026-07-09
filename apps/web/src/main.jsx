import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity,
  AlertCircle,
  Bell,
  Boxes,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Gauge,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogIn,
  Package,
  Plus,
  RefreshCcw,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  Warehouse,
} from 'lucide-react';
import './styles/app.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

function safeJson(value) {
  try {
    return JSON.stringify(value, null, 2);
  } catch (_error) {
    return String(value);
  }
}

function randomId(prefix) {
  return `${prefix}_${crypto.randomUUID()}`;
}

async function request(path, { method = 'GET', token, body, idempotencyKey, raw = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const message = data?.error?.message || `Request failed with ${response.status}`;
    throw new Error(message);
  }
  return raw ? text : data;
}

function useStoredState(key, fallback) {
  const [value, setValue] = useState(() => {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

function TextField({ label, value, onChange, type = 'text', placeholder, min }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        value={value}
        min={min}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function Button({ children, icon: Icon, onClick, variant = 'primary', disabled, type = 'button' }) {
  return (
    <button className={`button ${variant}`} disabled={disabled} onClick={onClick} type={type}>
      {Icon ? <Icon size={16} aria-hidden="true" /> : null}
      <span>{children}</span>
    </button>
  );
}

function Panel({ title, icon: Icon, children, action }) {
  return (
    <section className="panel">
      <header className="panelHeader">
        <div>
          <p className="eyebrow">{Icon ? <Icon size={15} /> : null} Workspace</p>
          <h2>{title}</h2>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

function StatusPill({ status }) {
  const key = String(status || 'unknown').toLowerCase();
  return <span className={`status ${key}`}>{status || 'unknown'}</span>;
}

function EmptyState({ icon: Icon, title, text }) {
  return (
    <div className="empty">
      <Icon size={22} />
      <strong>{title}</strong>
      <span>{text}</span>
    </div>
  );
}

function AuthPanel({ auth, setAuth, pushLog }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('StrongPassword123!');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const path = mode === 'register' ? '/api/v1/auth/register' : '/api/v1/auth/login';
      const data = await request(path, { method: 'POST', body: { email, password } });
      setAuth({ ...data, adminToken: auth.adminToken || '' });
      pushLog(`${mode === 'register' ? 'Registered' : 'Logged in'} ${data.user.email}`, data);
    } catch (error) {
      pushLog(error.message, null, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel title="Identity" icon={KeyRound}>
      <div className="segment">
        <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')} type="button">
          <LogIn size={15} /> Login
        </button>
        <button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')} type="button">
          <UserPlus size={15} /> Register
        </button>
      </div>
      <form className="formGrid" onSubmit={submit}>
        <TextField label="Email" value={email} onChange={setEmail} />
        <TextField label="Password" type="password" value={password} onChange={setPassword} />
        <Button icon={busy ? Loader2 : ShieldCheck} disabled={busy} type="submit">
          {mode === 'register' ? 'Create Account' : 'Start Session'}
        </Button>
      </form>
      <label className="field full">
        <span>Admin JWT</span>
        <textarea
          value={auth.adminToken || ''}
          placeholder="Paste an admin token to unlock admin actions."
          onChange={(event) => setAuth({ ...auth, adminToken: event.target.value.trim() })}
        />
      </label>
      {auth.user ? (
        <div className="identityCard">
          <CheckCircle2 size={18} />
          <div>
            <strong>{auth.user.email}</strong>
            <span>{auth.user.roles?.join(', ') || 'customer'}</span>
          </div>
        </div>
      ) : null}
    </Panel>
  );
}

function CatalogPanel({ adminToken, products, setProducts, pushLog }) {
  const [query, setQuery] = useState('');
  const [product, setProduct] = useState({
    sku: 'SKU-OPS-001',
    name: 'Resilient Checkout Hoodie',
    slug: 'resilient-checkout-hoodie',
    price: 4999,
    currency: 'USD',
    brand: 'Circuit Commerce',
  });
  const [category, setCategory] = useState({ name: 'Apparel', slug: 'apparel' });
  const [busy, setBusy] = useState(false);

  async function loadProducts() {
    setBusy(true);
    try {
      const search = query ? `?search=${encodeURIComponent(query)}` : '';
      const data = await request(`/api/v1/products${search}`);
      setProducts(data.products || []);
      pushLog(`Loaded ${data.products?.length || 0} products`, data);
    } catch (error) {
      pushLog(error.message, null, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function createCategory() {
    try {
      const data = await request('/api/v1/admin/categories', {
        method: 'POST',
        token: adminToken,
        body: category,
      });
      pushLog('Created category', data);
    } catch (error) {
      pushLog(error.message, null, 'error');
    }
  }

  async function createProduct() {
    try {
      const data = await request('/api/v1/admin/products', {
        method: 'POST',
        token: adminToken,
        body: { ...product, price: Number(product.price), imageMetadata: [] },
      });
      pushLog('Created product', data);
      await loadProducts();
    } catch (error) {
      pushLog(error.message, null, 'error');
    }
  }

  return (
    <Panel
      title="Catalog"
      icon={Package}
      action={
        <Button icon={RefreshCcw} onClick={loadProducts} variant="ghost" disabled={busy}>
          Refresh
        </Button>
      }
    >
      <div className="toolbar">
        <TextField label="Search" value={query} onChange={setQuery} placeholder="Name, SKU, brand" />
        <Button icon={Search} onClick={loadProducts} disabled={busy}>
          Search
        </Button>
      </div>
      <div className="split">
        <div className="list">
          {products.length ? (
            products.map((item) => (
              <article className="itemCard" key={item._id || item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.sku} · {item.brand || 'No brand'}</span>
                </div>
                <b>{item.currency || 'USD'} {(item.price / 100).toFixed(2)}</b>
              </article>
            ))
          ) : (
            <EmptyState icon={Package} title="No products loaded" text="Refresh the catalog or create one as admin." />
          )}
        </div>
        <div className="stack">
          <h3>Admin Create</h3>
          <div className="formGrid compact">
            <TextField label="Category" value={category.name} onChange={(name) => setCategory({ ...category, name })} />
            <TextField label="Category Slug" value={category.slug} onChange={(slug) => setCategory({ ...category, slug })} />
            <Button icon={Boxes} onClick={createCategory} variant="secondary">Category</Button>
            <TextField label="SKU" value={product.sku} onChange={(sku) => setProduct({ ...product, sku })} />
            <TextField label="Name" value={product.name} onChange={(name) => setProduct({ ...product, name })} />
            <TextField label="Slug" value={product.slug} onChange={(slug) => setProduct({ ...product, slug })} />
            <TextField label="Brand" value={product.brand} onChange={(brand) => setProduct({ ...product, brand })} />
            <TextField label="Price Cents" type="number" min="0" value={product.price} onChange={(price) => setProduct({ ...product, price })} />
            <Button icon={Plus} onClick={createProduct}>Product</Button>
          </div>
        </div>
      </div>
    </Panel>
  );
}

function CartPanel({ token, products, cart, setCart, pushLog }) {
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(1);

  async function loadCart() {
    try {
      const data = await request('/api/v1/cart', { token });
      setCart(data.cart);
      pushLog('Loaded cart', data);
    } catch (error) {
      pushLog(error.message, null, 'error');
    }
  }

  async function addItem() {
    try {
      const productId = selectedProductId || products[0]?._id || products[0]?.id;
      const data = await request('/api/v1/cart/items', {
        method: 'POST',
        token,
        body: { productId, quantity: Number(quantity) },
      });
      setCart(data.cart);
      pushLog('Added item to cart', data);
    } catch (error) {
      pushLog(error.message, null, 'error');
    }
  }

  async function clearCart() {
    try {
      await request('/api/v1/cart', { method: 'DELETE', token });
      setCart({ ...cart, items: [] });
      pushLog('Cleared cart');
    } catch (error) {
      pushLog(error.message, null, 'error');
    }
  }

  const total = (cart?.items || []).reduce((sum, item) => sum + item.quantity * item.priceSnapshot, 0);

  return (
    <Panel
      title="Cart"
      icon={ShoppingCart}
      action={<Button icon={RefreshCcw} onClick={loadCart} variant="ghost">Refresh</Button>}
    >
      <div className="toolbar">
        <label className="field">
          <span>Product</span>
          <select value={selectedProductId} onChange={(event) => setSelectedProductId(event.target.value)}>
            <option value="">First loaded product</option>
            {products.map((product) => (
              <option key={product._id || product.id} value={product._id || product.id}>{product.name}</option>
            ))}
          </select>
        </label>
        <TextField label="Qty" type="number" min="1" value={quantity} onChange={setQuantity} />
        <Button icon={Plus} onClick={addItem}>Add</Button>
        <Button icon={Trash2} onClick={clearCart} variant="danger">Clear</Button>
      </div>
      <div className="list">
        {cart?.items?.length ? (
          cart.items.map((item) => (
            <article className="itemCard" key={item.productId}>
              <div>
                <strong>{item.name || item.productId}</strong>
                <span>{item.quantity} unit(s) · price snapshot</span>
              </div>
              <b>USD {((item.priceSnapshot * item.quantity) / 100).toFixed(2)}</b>
            </article>
          ))
        ) : (
          <EmptyState icon={ShoppingCart} title="Cart is empty" text="Load products, pick one, and add it to the cart." />
        )}
      </div>
      <div className="totalBar">
        <span>Total snapshot</span>
        <b>USD {(total / 100).toFixed(2)}</b>
      </div>
    </Panel>
  );
}

function InventoryPanel({ adminToken, products, pushLog }) {
  const [productId, setProductId] = useState('');
  const [available, setAvailable] = useState(25);
  const [stock, setStock] = useState(null);

  async function setInventory() {
    try {
      const id = productId || products[0]?._id || products[0]?.id;
      const data = await request(`/api/v1/admin/inventory/${id}`, {
        method: 'PATCH',
        token: adminToken,
        body: { available: Number(available), lowStockThreshold: 5 },
      });
      setStock(data.stock);
      pushLog('Updated inventory', data);
    } catch (error) {
      pushLog(error.message, null, 'error');
    }
  }

  async function readInventory() {
    try {
      const id = productId || products[0]?._id || products[0]?.id;
      const data = await request(`/api/v1/inventory/${id}`);
      setStock(data.stock);
      pushLog('Loaded inventory', data);
    } catch (error) {
      pushLog(error.message, null, 'error');
    }
  }

  return (
    <Panel title="Inventory" icon={Warehouse}>
      <div className="toolbar">
        <label className="field">
          <span>Product</span>
          <select value={productId} onChange={(event) => setProductId(event.target.value)}>
            <option value="">First loaded product</option>
            {products.map((product) => (
              <option key={product._id || product.id} value={product._id || product.id}>{product.name}</option>
            ))}
          </select>
        </label>
        <TextField label="Available" type="number" min="0" value={available} onChange={setAvailable} />
        <Button icon={Warehouse} onClick={setInventory}>Set Stock</Button>
        <Button icon={RefreshCcw} onClick={readInventory} variant="ghost">Read</Button>
      </div>
      {stock ? (
        <div className="statGrid">
          <div><span>Available</span><b>{stock.available}</b></div>
          <div><span>Reserved</span><b>{stock.reserved}</b></div>
          <div><span>Threshold</span><b>{stock.lowStockThreshold}</b></div>
        </div>
      ) : null}
    </Panel>
  );
}

function OrdersPanel({ token, orders, setOrders, pushLog }) {
  const [paymentId, setPaymentId] = useState('');

  async function createOrder() {
    try {
      const data = await request('/api/v1/orders', {
        method: 'POST',
        token,
        idempotencyKey: randomId('order_idem'),
        body: { currency: 'USD' },
      });
      setOrders([data.order, ...orders]);
      setPaymentId(data.order?.paymentId || '');
      pushLog('Created order saga', data);
    } catch (error) {
      pushLog(error.message, null, 'error');
    }
  }

  async function loadOrders() {
    try {
      const data = await request('/api/v1/orders', { token });
      setOrders(data.orders || []);
      pushLog('Loaded orders', data);
    } catch (error) {
      pushLog(error.message, null, 'error');
    }
  }

  async function markPayment(succeeded) {
    try {
      const path = succeeded ? '/api/v1/payments/mock/success' : '/api/v1/payments/mock/fail';
      const data = await request(path, {
        method: 'POST',
        token,
        body: { paymentId, reason: succeeded ? undefined : 'Customer test failure' },
      });
      pushLog(succeeded ? 'Mock payment succeeded' : 'Mock payment failed', data);
      await loadOrders();
    } catch (error) {
      pushLog(error.message, null, 'error');
    }
  }

  return (
    <Panel
      title="Checkout Saga"
      icon={ClipboardList}
      action={<Button icon={RefreshCcw} onClick={loadOrders} variant="ghost">Refresh</Button>}
    >
      <div className="toolbar">
        <Button icon={Sparkles} onClick={createOrder}>Create Order</Button>
        <TextField label="Payment ID" value={paymentId} onChange={setPaymentId} placeholder="pay id from created order" />
        <Button icon={CheckCircle2} onClick={() => markPayment(true)} variant="secondary">Success</Button>
        <Button icon={AlertCircle} onClick={() => markPayment(false)} variant="danger">Fail</Button>
      </div>
      <div className="list">
        {orders.length ? (
          orders.map((order) => (
            <article className="itemCard order" key={order._id || order.id}>
              <div>
                <strong>{order._id || order.id}</strong>
                <span>{order.items?.length || 0} item(s) · payment {order.paymentId || 'pending'}</span>
              </div>
              <StatusPill status={order.status} />
              <b>USD {((order.totalAmount || 0) / 100).toFixed(2)}</b>
            </article>
          ))
        ) : (
          <EmptyState icon={ClipboardList} title="No orders yet" text="Add cart items, stock inventory, then start the Saga." />
        )}
      </div>
    </Panel>
  );
}

function AdminPanel({ adminToken, pushLog }) {
  const [adminData, setAdminData] = useState({});

  async function load(path, key) {
    try {
      const data = await request(path, { token: adminToken });
      setAdminData((current) => ({ ...current, [key]: data }));
      pushLog(`Loaded ${key}`, data);
    } catch (error) {
      pushLog(error.message, null, 'error');
    }
  }

  return (
    <Panel title="Admin Operations" icon={Users}>
      <div className="adminGrid">
        <Button icon={Users} onClick={() => load('/api/v1/admin/users', 'users')} variant="secondary">Users</Button>
        <Button icon={Warehouse} onClick={() => load('/api/v1/admin/inventory', 'inventory')} variant="secondary">Inventory</Button>
        <Button icon={ClipboardList} onClick={() => load('/api/v1/admin/orders', 'orders')} variant="secondary">Orders</Button>
        <Button icon={CreditCard} onClick={() => load('/api/v1/admin/payments', 'payments')} variant="secondary">Payments</Button>
        <Button icon={Bell} onClick={() => load('/api/v1/admin/notifications', 'notifications')} variant="secondary">Notifications</Button>
      </div>
      <pre className="jsonBox">{safeJson(adminData)}</pre>
    </Panel>
  );
}

function OpsPanel({ pushLog }) {
  const [health, setHealth] = useState(null);
  const [metrics, setMetrics] = useState('');

  async function check() {
    try {
      const data = await request('/health');
      const metricText = await fetch(`${API_BASE_URL}/metrics`).then((response) => response.text());
      setHealth(data);
      setMetrics(metricText || 'No metrics emitted yet.');
      pushLog('Gateway is healthy', data);
    } catch (error) {
      pushLog(error.message, null, 'error');
    }
  }

  return (
    <Panel title="Runtime" icon={Gauge} action={<Button icon={Activity} onClick={check} variant="ghost">Check</Button>}>
      <div className="statGrid">
        <div><span>Gateway</span><b>{health?.status || 'unknown'}</b></div>
        <div><span>API Base</span><b>{API_BASE_URL.replace(/^https?:\/\//, '')}</b></div>
      </div>
      <pre className="metricsBox">{metrics || 'Run a check to load gateway metrics.'}</pre>
    </Panel>
  );
}

function EventLog({ logs, clear }) {
  return (
    <aside className="eventLog">
      <header>
        <div>
          <p className="eyebrow"><Activity size={14} /> Live</p>
          <h2>Activity</h2>
        </div>
        <Button icon={Trash2} onClick={clear} variant="ghost">Clear</Button>
      </header>
      <div className="logList">
        {logs.length ? (
          logs.map((log) => (
            <article className={`logEntry ${log.kind}`} key={log.id}>
              <strong>{log.message}</strong>
              <span>{log.time}</span>
              {log.data ? <pre>{safeJson(log.data)}</pre> : null}
            </article>
          ))
        ) : (
          <EmptyState icon={Activity} title="No activity yet" text="Run a workflow and responses will appear here." />
        )}
      </div>
    </aside>
  );
}

function App() {
  const [auth, setAuth] = useStoredState('commerce-auth', { user: null, accessToken: '', refreshToken: '', adminToken: '' });
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(null);
  const [orders, setOrders] = useState([]);
  const [logs, setLogs] = useState([]);
  const token = auth.accessToken;
  const adminToken = auth.adminToken || token;

  const nav = useMemo(
    () => [
      ['Identity', KeyRound],
      ['Catalog', Package],
      ['Cart', ShoppingCart],
      ['Inventory', Warehouse],
      ['Checkout', ClipboardList],
      ['Admin', Users],
      ['Runtime', Gauge],
    ],
    [],
  );

  function pushLog(message, data, kind = 'ok') {
    setLogs((current) => [
      { id: crypto.randomUUID(), message, data, kind, time: new Date().toLocaleTimeString() },
      ...current,
    ].slice(0, 20));
  }

  return (
    <main className="appShell">
      <nav className="sidebar">
        <div className="brand">
          <LayoutDashboard size={22} />
          <div>
            <strong>CommerceOps</strong>
            <span>Microservices Console</span>
          </div>
        </div>
        <div className="navList">
          {nav.map(([label, Icon]) => (
            <a href={`#${label.toLowerCase()}`} key={label}>
              <Icon size={17} /> {label}
            </a>
          ))}
        </div>
      </nav>
      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow"><ShieldCheck size={15} /> API Gateway</p>
            <h1>E-commerce Control Plane</h1>
          </div>
          <div className="session">
            <span>{auth.user?.email || 'Guest session'}</span>
            <StatusPill status={token ? 'authenticated' : 'anonymous'} />
          </div>
        </header>
        <div className="contentGrid">
          <div className="mainPanels">
            <div id="identity"><AuthPanel auth={auth} setAuth={setAuth} pushLog={pushLog} /></div>
            <div id="catalog"><CatalogPanel adminToken={adminToken} products={products} setProducts={setProducts} pushLog={pushLog} /></div>
            <div id="cart"><CartPanel token={token} products={products} cart={cart} setCart={setCart} pushLog={pushLog} /></div>
            <div id="inventory"><InventoryPanel adminToken={adminToken} products={products} pushLog={pushLog} /></div>
            <div id="checkout"><OrdersPanel token={token} orders={orders} setOrders={setOrders} pushLog={pushLog} /></div>
            <div id="admin"><AdminPanel adminToken={adminToken} pushLog={pushLog} /></div>
            <div id="runtime"><OpsPanel pushLog={pushLog} /></div>
          </div>
          <EventLog logs={logs} clear={() => setLogs([])} />
        </div>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
