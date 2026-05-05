import { Link } from 'react-router-dom'
import { Shirt, Zap, Shield, Truck, Star, ArrowRight, CheckCircle } from 'lucide-react'

const FEATURES = [
  { icon: Shirt,   title: 'Live Canvas Designer', desc: 'Drag-and-drop text, images, and shapes. See your shirt come to life in real time.' },
  { icon: Zap,     title: 'Instant Price Updates', desc: 'Price adjusts automatically as you add design elements — no surprises at checkout.' },
  { icon: Shield,  title: 'Real-Time Stock Levels', desc: 'We show you exactly what\'s available. No overselling, ever.' },
  { icon: Truck,   title: 'Fast Fulfillment',       desc: 'Orders confirmed before 12PM ship same day. Track every step.' },
]

const TESTIMONIALS = [
  { name: 'Maria S.', text: 'Designed my team\'s jerseys in 10 minutes. The canvas tool is incredibly intuitive.', rating: 5 },
  { name: 'Carlo R.', text: 'Stock transparency is a game changer. I knew exactly what was available before ordering.', rating: 5 },
  { name: 'Jess T.',  text: 'Print quality exceeded expectations. Will definitely order again for our next event.', rating: 5 },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] text-white py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-sm mb-6">
            <Zap size={14} className="text-[#f5a623]" />
            Real-time design preview — no guesswork
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Design Your Perfect Shirt.<br />
            <span className="text-[#e94560]">Order with Confidence.</span>
          </h1>
          <p className="text-xl text-white/70 mb-10 max-w-2xl mx-auto">
            Yangman's live canvas lets you customize every detail — then shows you real stock levels
            and transparent pricing before you commit.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/canvas"
              className="inline-flex items-center gap-2 bg-[#e94560] hover:bg-[#c73652] text-white
                font-semibold px-8 py-4 rounded-xl transition-colors text-lg">
              Start Designing <ArrowRight size={20} />
            </Link>
            <Link to="/orders"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white
                font-semibold px-8 py-4 rounded-xl transition-colors text-lg border border-white/20">
              Track My Order
            </Link>
          </div>
          <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-white/60">
            {['Free design tool', 'No minimum order', 'Ships nationwide', '30-day returns'].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <CheckCircle size={14} className="text-[#f5a623]" /> {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-[#1a1a2e] mb-12">
            Everything you need to order right
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-[#e94560]/10 rounded-xl flex items-center justify-center mb-4">
                  <Icon size={24} className="text-[#e94560]" />
                </div>
                <h3 className="font-semibold text-[#1a1a2e] mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Variations */}
      <section className="py-20 px-4 bg-[#1a1a2e] text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to create something unique?</h2>
          <p className="text-white/60 mb-8 text-lg">Join thousands of customers who've designed with Yangman.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/canvas"
              className="bg-[#e94560] hover:bg-[#c73652] text-white font-semibold px-8 py-4 rounded-xl transition-colors">
              Design a Shirt Now
            </Link>
            <Link to="/canvas"
              className="bg-[#f5a623] hover:bg-[#d4901f] text-[#1a1a2e] font-semibold px-8 py-4 rounded-xl transition-colors">
              Browse Templates
            </Link>
            <Link to="/canvas"
              className="border border-white/30 hover:bg-white/10 text-white font-semibold px-8 py-4 rounded-xl transition-colors">
              Upload My Design
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-[#1a1a2e] mb-12">What customers say</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(({ name, text, rating }) => (
              <div key={name} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: rating }).map((_, i) => (
                    <Star key={i} size={16} className="text-[#f5a623] fill-[#f5a623]" />
                  ))}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed mb-4">"{text}"</p>
                <p className="font-semibold text-[#1a1a2e] text-sm">{name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
