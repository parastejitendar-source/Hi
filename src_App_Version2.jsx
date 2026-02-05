import React, { useEffect, useRef, useState } from "react";

/*
 CrystAura - Single-file React App (TailwindCSS)
 - Product grid from an in-file array (replace with API when ready)
 - Product detail modal, Add to Cart, Cart drawer
 - Cart persisted in localStorage
 - Simple mock checkout (no payment integration) with order summary
*/

// Sample product data - replace with real SKUs
const SAMPLE_PRODUCTS = [
  {
    id: "cr-001",
    title: "Clear Quartz Bracelet",
    price: 299,
    origin: "Jabalpur Edition",
    stock: 12,
    img: "https://images.unsplash.com/photo-1519741491650-4e2f0a7b3b6d?auto=format&fit=crop&w=800&q=60",
    desc: "Handpicked clear quartz beads to amplify intention and clarity.",
  },
  {
    id: "cr-002",
    title: "Rose Quartz Heart",
    price: 199,
    origin: "Limited",
    stock: 8,
    img: "https://images.unsplash.com/photo-1582719478250-6f6a1f0f6e6f?auto=format&fit=crop&w=800&q=60",
    desc: "Polished rose quartz heart — carry love energy with you.",
  },
  {
    id: "cr-003",
    title: "Amethyst Pendant",
    price: 449,
    origin: "Handpicked",
    stock: 5,
    img: "https://images.unsplash.com/photo-1610465297017-8b6c2b9a2b28?auto=format&fit=crop&w=800&q=60",
    desc: "A small amethyst pendant for calm and focus.",
  },
];

export default function App() {
  const [products] = useState(SAMPLE_PRODUCTS);
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("crystaura_cart")) || {};
    } catch (e) {
      return {};
    }
  });
  const [showCart, setShowCart] = useState(false);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState("");
  const [checkoutSuccess, setCheckoutSuccess] = useState(null);

  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    localStorage.setItem("crystaura_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    // cleanup timer on unmount
    return () => {
      if (toastTimer.current) {
        clearTimeout(toastTimer.current);
      }
    };
  }, []);

  const formatPrice = (v) => `₹${v.toLocaleString("en-IN")}`;

  const addToCart = (product, qty = 1) => {
    if (!product || product.stock <= 0) {
      showToast("Out of stock");
      return;
    }
    setCart((c) => {
      const existing = c[product.id]
        ? { ...c[product.id] }
        : { ...product, qty: 0 };
      const newQty = Math.min(existing.qty + qty, product.stock);
      return { ...c, [product.id]: { ...existing, qty: newQty } };
    });
    showToast(`${product.title} added`);
  };

  const updateQty = (id, qty) => {
    setCart((c) => {
      const copy = { ...c };
      if (!copy[id]) return copy;
      if (qty <= 0) delete copy[id];
      else copy[id].qty = Math.min(qty, copy[id].stock || qty);
      return copy;
    });
  };

  const clearCart = () => setCart({});

  const total = Object.values(cart).reduce((s, p) => s + p.price * p.qty, 0);

  const checkout = ({ name, phone, address }) => {
    if (Object.keys(cart).length === 0) {
      showToast("Cart is empty");
      return;
    }
    // Mock checkout - in reality, call backend / payment gateway
    const order = {
      id: `ORD-${Date.now()}`,
      items: Object.values(cart),
      total,
      customer: { name, phone, address },
      createdAt: new Date().toISOString(),
    };
    console.log("Order created:", order);
    setCheckoutSuccess(order);
    clearCart();
  };

  function showToast(msg = "", duration = 1400) {
    setMessage(msg);
    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
    }
    toastTimer.current = window.setTimeout(() => {
      setMessage("");
      toastTimer.current = null;
    }, duration);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white text-gray-800">
      <header className="max-w-5xl mx-auto p-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">CrystAura</h1>
          <p className="text-sm text-gray-600">Crystal jewelry & boutique picks — Jabalpur</p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="https://instagram.com/your_instagram_handle"
            target="_blank"
            rel="noreferrer"
            className="text-sm px-3 py-2 border rounded-lg hover:shadow"
          >
            Instagram
          </a>
          <button
            onClick={() => setShowCart(true)}
            className="bg-purple-600 text-white px-3 py-2 rounded-lg shadow"
          >
            Cart ({Object.keys(cart).length})
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4">
        {/* Hero */}
        <section className="bg-white rounded-2xl p-6 mb-6 shadow">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex-1">
              <h2 className="text-3xl font-extrabold">Handpicked crystals — Made in Jabalpur</h2>
              <p className="mt-2 text-gray-600">Limited jabalpur editions. Ethically sourced, beautifully wrapped.</p>
              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => window.scrollTo({ top: 9999, behavior: "smooth" })}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg"
                >
                  Shop Now
                </button>
                <a href="#about" className="px-4 py-2 border rounded-lg">
                  Learn More
                </a>
              </div>
            </div>
            <div className="w-64 h-40 rounded-xl overflow-hidden shadow">
              <img src={products[0].img} alt="hero" className="w-full h-full object-cover" />
            </div>
          </div>
        </section>

        {/* Product Grid */}
        <section>
          <h3 className="text-xl font-semibold mb-3">Shop</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <div key={p.id} className="bg-white rounded-xl p-3 shadow">
                <div className="h-44 rounded-md overflow-hidden mb-3">
                  <img src={p.img} alt={p.title} className="w-full h-full object-cover" />
                </div>
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold">{p.title}</h4>
                    <p className="text-sm text-gray-500">{p.origin}</p>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{formatPrice(p.price)}</div>
                    <div className="text-xs text-gray-500">{p.stock} in stock</div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mt-2">{p.desc}</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => setSelected(p)} className="flex-1 px-3 py-2 border rounded-lg">
                    View
                  </button>
                  <button
                    onClick={() => addToCart(p, 1)}
                    className="px-3 py-2 bg-purple-600 text-white rounded-lg"
                  >
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* About & Footer */}
        <section id="about" className="mt-8 bg-white rounded-xl p-6 shadow">
          <h3 className="text-lg font-semibold">About CrystAura</h3>
          <p className="mt-2 text-gray-600">
            CrystAura curates healing crystals and handmade jewelry sourced from local markets in Madhya
            Pradesh. We focus on authenticity, gentle energy, and beautiful packaging. Local buyers can choose
            pickup to save on shipping.
          </p>
          <div className="mt-4 flex gap-3">
            <a href="tel:+919999999999" className="px-4 py-2 border rounded-lg">Call / WhatsApp</a>
            <a href="mailto:prince.mnc75@gmail.com" className="px-4 py-2 border rounded-lg">Email</a>
          </div>
        </section>
      </main>

      {/* Cart Drawer */}
      {showCart && (
        <div className="fixed inset-0 bg-black/40 flex justify-end z-40">
          <div className="w-full sm:w-96 bg-white h-full p-4 overflow-auto">
            <div className="flex justify-between items-center">
              <h4 className="font-semibold">Your Cart</h4>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    clearCart();
                    showToast("Cart cleared");
                  }}
                  className="text-sm"
                >
                  Clear
                </button>
                <button onClick={() => setShowCart(false)} className="text-sm">Close</button>
              </div>
            </div>

            <div className="mt-4">
              {Object.keys(cart).length === 0 && <div className="text-gray-500">Cart is empty</div>}
              {Object.values(cart).map((item) => (
                <div key={item.id} className="flex gap-3 items-center border-b py-3">
                  <img src={item.img} alt={item.title} className="w-16 h-16 object-cover rounded-md" />
                  <div className="flex-1">
                    <div className="font-semibold">{item.title}</div>
                    <div className="text-sm text-gray-500">{formatPrice(item.price)} x {item.qty}</div>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        onClick={() => updateQty(item.id, item.qty - 1)}
                        className="px-2 py-1 border rounded"
                        aria-label={`Decrease ${item.title}`}
                      >
                        -
                      </button>
                      <div className="px-3">{item.qty}</div>
                      <button
                        onClick={() => updateQty(item.id, item.qty + 1)}
                        className="px-2 py-1 border rounded"
                        aria-label={`Increase ${item.title}`}
                      >
                        +
                      </button>
                      <button onClick={() => updateQty(item.id, 0)} className="ml-3 text-sm text-red-500">Remove</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4">
              <div className="flex justify-between items-center">
                <div className="text-gray-600">Total</div>
                <div className="font-bold">{formatPrice(total)}</div>
              </div>

              <CheckoutForm onCheckout={checkout} disabled={Object.keys(cart).length === 0} />

              <div className="mt-3 text-sm text-gray-500">We will contact you on WhatsApp for order confirmation. 30-day happiness guarantee.</div>
            </div>
          </div>
        </div>
      )}

      {/* Selected product modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-4 max-w-xl w-full">
            <div className="flex gap-4">
              <img src={selected.img} alt="sel" className="w-32 h-32 object-cover rounded-md" />
              <div className="flex-1">
                <h4 className="font-semibold">{selected.title}</h4>
                <div className="text-sm text-gray-500">{formatPrice(selected.price)} • {selected.origin}</div>
                <p className="mt-2 text-gray-600">{selected.desc}</p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => { addToCart(selected, 1); setSelected(null); }}
                    className="px-3 py-2 bg-purple-600 text-white rounded-lg"
                  >
                    Add to Cart
                  </button>
                  <button onClick={() => setSelected(null)} className="px-3 py-2 border rounded-lg">Close</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating message */}
      {message && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-black text-white px-4 py-2 rounded-full shadow z-50">
          {message}
        </div>
      )}

      {/* Checkout success */}
      {checkoutSuccess && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-xl max-w-md w-full text-center">
            <h4 className="font-semibold">Order placed</h4>
            <p className="mt-2 text-gray-600">
              Thank you {checkoutSuccess.customer.name}. Your order <strong>{checkoutSuccess.id}</strong> has been recorded.
              We'll contact you shortly to confirm delivery and payment.
            </p>
            <div className="mt-4">
              <button onClick={() => setCheckoutSuccess(null)} className="px-4 py-2 bg-purple-600 text-white rounded-lg">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CheckoutForm({ onCheckout, disabled }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!name || !phone) return alert("Please enter name and phone");
        onCheckout({ name, phone, address });
      }}
      className="mt-4"
    >
      <input
        className="w-full mb-2 p-2 border rounded"
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        className="w-full mb-2 p-2 border rounded"
        placeholder="Phone (WhatsApp)"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      <textarea
        className="w-full mb-2 p-2 border rounded"
        placeholder="Address (optional for pickup)"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
      />
      <div className="flex gap-2">
        <button
          disabled={disabled}
          type="submit"
          className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg disabled:opacity-50"
        >
          Place Order
        </button>
      </div>
    </form>
  );
}