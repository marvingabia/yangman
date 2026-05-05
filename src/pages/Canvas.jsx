import { useEffect, useRef, useState, useCallback } from "react";
import { Canvas as FabricCanvas, FabricText, FabricImage, Rect, Circle } from "fabric";
import { useCanvasStore } from "../store/canvasStore";
import { useCartStore } from "../store/cartStore";
import { useAuthStore } from "../store/authStore";
import { useOrdersStore } from "../store/ordersStore";
import { calculatePrice, formatPHP } from "../utils/pricing";
import { validateImageFile } from "../utils/validation";
import { inventoryApi } from "../api/inventory";
import { Type, ImageIcon, Square, Circle as CircleIcon, Trash2, Eye, EyeOff, Lock, Unlock, Undo2, Redo2, RotateCcw, ShoppingCart, ChevronUp, ChevronDown } from "lucide-react";
import toast from "react-hot-toast";

const SIZES = ["XS","S","M","L","XL","2XL","3XL"];
const SHIRT_COLORS = [
  { label: "White",  value: "#FFFFFF" },
  { label: "Black",  value: "#1a1a1a" },
  { label: "Navy",   value: "#1a1a2e" },
  { label: "Red",    value: "#e94560" },
  { label: "Gray",   value: "#9ca3af" },
  { label: "Yellow", value: "#f5a623" },
];

export default function CanvasPage() {
  const navigate = useNavigate()
  const frontRef = useRef(null)
  const backRef  = useRef(null)
  const [fcFront, setFcFront] = useState(null)
  const [fcBack,  setFcBack]  = useState(null)
  const [view,    setView]    = useState('back')
  const [number,    setNumber]    = useState('08')
  const [name,      setName]      = useState('ANDREW')
  const [font,      setFont]      = useState('Impact')
  const [textColor, setTextColor] = useState('#1a1a1a')
  const [garment,   setGarment]   = useState('T-Shirt')
  const [showPersonalise, setShowPersonalise] = useState(false)

  const { selectedSize, setSelectedSize, selectedColor, setSelectedColor } = useCanvasStore()
  const cartItems  = useCartStore((s) => s.items)
  const clearCart  = useCartStore((s) => s.clearCart)
  const user       = useAuthStore((s) => s.user)
  const placeOrder = useOrdersStore((s) => s.placeOrder)

  const sizeObj = SIZES.find(s => s.label === selectedSize) || SIZES[1]
  const price = sizeObj.price + ((number || name) ? 50 : 0)

  useEffect(() => {
    const front = new FabricCanvas(frontRef.current, { width: 400, height: 460, backgroundColor: 'transparent' })
    const back  = new FabricCanvas(backRef.current,  { width: 400, height: 460, backgroundColor: 'transparent' })
    setFcFront(front)
    setFcBack(back)
    return () => { front.dispose(); back.dispose() }
  }, [])

  useEffect(() => {
    if (!fcFront) return
    fcFront.clear()
    if (name) fcFront.add(new FabricText(name.toUpperCase(), { left: 200, top: 300, fontSize: 34, fontFamily: font, fill: textColor, originX: 'center', fontWeight: 'bold', selectable: false }))
    fcFront.renderAll()
  }, [fcFront, name, font, textColor])

  useEffect(() => {
    if (!fcBack) return
    fcBack.clear()
    if (number) fcBack.add(new FabricText(number, { left: 200, top: 160, fontSize: 110, fontFamily: font, fill: textColor, originX: 'center', fontWeight: 'bold', selectable: false }))
    if (name)   fcBack.add(new FabricText(name.toUpperCase(), { left: 200, top: 295, fontSize: 34, fontFamily: font, fill: textColor, originX: 'center', fontWeight: 'bold', selectable: false }))
    fcBack.renderAll()
  }, [fcBack, number, name, font, textColor])

  const handlePlaceOrder = () => {
    if (!user) { toast.error('Please log in or register to place an order'); navigate('/login'); return }
    const item = { cartId: crypto.randomUUID(), sku: selectedSize + '-default', designId: 'canvas-' + Date.now(), garmentType: garment, number, name, font, textColor, qty: 1, unitPrice: price, size: selectedSize, color: selectedColor }
    placeOrder(user, [...cartItems, item])
    clearCart()
    toast.success('Order placed!')
    navigate('/dashboard')
  }

  const GarmentSVG = GARMENT_SVG[garment]

  return (
    <div className="min-h-screen bg-[#faf9f7]">
      <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-10">

        {/* LEFT */}
        <div className="flex flex-row gap-3 flex-1">
          <div className="flex flex-col gap-2">
            {COLORS.map(({ value, label }) => (
              <button key={value} onClick={() => setSelectedColor(value)} title={label}
                className={"w-14 h-14 rounded-xl border-2 bg-white flex items-center justify-center overflow-hidden transition-all " + (selectedColor === value ? 'border-[#e94560] shadow-md scale-105' : 'border-gray-200 hover:border-gray-400')}>
                <div className="w-10 h-10"><GarmentSVG color={value} /></div>
              </button>
            ))}
          </div>

          <div className="flex-1 flex flex-col gap-3">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 flex items-center justify-center" style={{ minHeight: 500 }}>
              <div className="relative w-full max-w-xs" style={{ aspectRatio: '400/460' }}>
                <GarmentSVG color={selectedColor} />
                <canvas ref={frontRef} className="absolute inset-0 w-full h-full" style={{ zIndex: 1, display: view === 'front' ? 'block' : 'none' }} />
                <canvas ref={backRef}  className="absolute inset-0 w-full h-full" style={{ zIndex: 1, display: view === 'back'  ? 'block' : 'none' }} />
              </div>
            </div>
            <div className="flex gap-2 justify-center">
              {['front','back'].map(v => (
                <button key={v} onClick={() => setView(v)}
                  className={"px-5 py-1.5 rounded-full text-sm font-medium border capitalize transition-colors " + (view === v ? 'bg-[#1a1a2e] text-white border-[#1a1a2e]' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-400')}>
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="w-full lg:w-80 flex-shrink-0 space-y-5">
          <div className="flex gap-2">
            {GARMENTS.map(g => (
              <button key={g} onClick={() => setGarment(g)}
                className={"flex-1 py-1.5 rounded-full text-xs font-medium border transition-colors " + (garment === g ? 'bg-[#1a1a2e] text-white border-[#1a1a2e]' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-400')}>
                {g}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm font-semibold text-gray-700 mb-3">Select size</p>
            <div className="grid grid-cols-3 gap-2">
              {SIZES.map(({ label, price: p }) => (
                <button key={label} onClick={() => setSelectedSize(label)}
                  className={"py-2.5 rounded-xl text-sm border transition-colors " + (selectedSize === label ? 'bg-[#1a1a2e] text-white border-[#1a1a2e] font-semibold' : 'border-gray-200 hover:border-gray-400 bg-white text-gray-700')}>
                  <div className="font-semibold">{label}</div>
                  <div className="text-xs opacity-70">{formatPHP(p)}</div>
                </button>
              ))}
            </div>
            <button className="mt-3 flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600">
              <Info size={12} /> Size chart
            </button>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <p className="text-3xl font-bold text-gray-900 mb-1">{formatPHP(price)}</p>
            <p className="text-xs text-gray-400 mb-4">excl. shipping costs</p>
            <button onClick={() => setShowPersonalise(!showPersonalise)}
              className="w-full bg-[#e94560] hover:bg-[#c73652] text-white font-semibold py-3.5 rounded-xl transition-colors text-base mb-2">
              {showPersonalise ? 'Hide personalisation' : 'Start personalising'}
            </button>
            <button onClick={handlePlaceOrder}
              className="w-full bg-[#1a1a2e] hover:bg-[#0f1520] text-white font-semibold py-3 rounded-xl transition-colors text-sm">
              Place Order
            </button>
            {!user && (
              <p className="text-xs text-center text-gray-400 mt-2">
                <a href="/login" className="text-[#e94560] hover:underline">Log in</a> or{' '}
                <a href="/register" className="text-[#e94560] hover:underline">register</a> to order
              </p>
            )}
          </div>

          {showPersonalise && (
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
              <p className="text-sm font-semibold text-gray-700">Personalise</p>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Back Number</label>
                <input value={number} onChange={e => setNumber(e.target.value)} maxLength={3} placeholder="08"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-2xl font-bold text-center tracking-widest focus:outline-none focus:ring-2 focus:ring-[#e94560]/30 focus:border-[#e94560]" />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Name</label>
                <input value={name} onChange={e => setName(e.target.value)} maxLength={16} placeholder="ANDREW"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-lg font-bold text-center tracking-wider focus:outline-none focus:ring-2 focus:ring-[#e94560]/30 focus:border-[#e94560]" />
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="text-xs text-gray-500 mb-1 block">Font</label>
                  <select value={font} onChange={e => setFont(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]/30">
                    {FONTS.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Color</label>
                  <input type="color" value={textColor} onChange={e => setTextColor(e.target.value)}
                    className="w-10 h-10 rounded-xl border border-gray-200 cursor-pointer p-0.5" />
                </div>
              </div>
              <div className="rounded-xl py-4 px-4 text-center" style={{ backgroundColor: selectedColor }}>
                <div style={{ fontFamily: font, color: textColor, fontSize: 36, fontWeight: 'bold', lineHeight: 1 }}>{number || '08'}</div>
                <div style={{ fontFamily: font, color: textColor, fontSize: 16, fontWeight: 'bold', letterSpacing: 3, marginTop: 4 }}>{name || 'YOUR NAME'}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
