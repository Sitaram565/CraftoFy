import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getProductById } from '../../api/productApi';
import Loading from '../../components/ui/Loading';
import NotFound from '../../components/ui/NotFound';
import { AiFillStar } from 'react-icons/ai';
import { FiShoppingCart, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { MdLocalShipping, MdVerified } from 'react-icons/md';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/* ── colour/geometry by category ─────────────────────────── */
const CATEGORY_COLOR = {
  furniture:'#8B4513', 'home-decoration':'#6B8B4A', sofas:'#C8A87A',
  bedroom:'#7A5A8B', tables:'#A0622A', chairs:'#5A7A9A',
  kitchen:'#8A6A4A', bath:'#4A7A7A',
};

function AutoRotate({ children }) {
  const g = useRef();
  useFrame((_, dt) => { if (g.current) g.current.rotation.y += dt * 0.45; });
  return <group ref={g}>{children}</group>;
}

function ProductMesh3D({ category, title }) {
  const color = CATEGORY_COLOR[category?.toLowerCase()] || '#8B6A3A';
  const dark  = darkOf(color);
  function darkOf(c) {
    const r=parseInt(c.slice(1,3),16), g=parseInt(c.slice(3,5),16), b=parseInt(c.slice(5,7),16);
    return `#${hx(Math.round(r*0.55))}${hx(Math.round(g*0.5))}${hx(Math.round(b*0.45))}`;
  }
  function hx(n) { return Math.max(0,Math.min(255,n)).toString(16).padStart(2,'0'); }
  const m  = <meshStandardMaterial color={color} roughness={0.55} metalness={0.08}/>;
  const dm = <meshStandardMaterial color={dark}  roughness={0.48} metalness={0.12}/>;
  const fab = <meshStandardMaterial color="#E8DFD0" roughness={0.9}/>;

  const t = (title||'').toLowerCase();
  if (t.includes('sofa') || t.includes('couch') || category==='sofas') return (
    <group>
      <mesh position={[0,0.22,0]} castShadow><boxGeometry args={[2.0,0.42,0.8]}/>{m}</mesh>
      <mesh position={[0,0.6,-0.32]}><boxGeometry args={[2.0,0.46,0.16]}/>{m}</mesh>
      <mesh position={[0.94,0.42,0]}><boxGeometry args={[0.18,0.26,0.8]}/>{m}</mesh>
      <mesh position={[-0.94,0.42,0]}><boxGeometry args={[0.18,0.26,0.8]}/>{m}</mesh>
      {[-0.5,0.5].map((x,i)=><mesh key={i} position={[x,0.46,0]}><boxGeometry args={[0.88,0.07,0.68]}/>{fab}</mesh>)}
      {[[-0.82,-0.28],[-0.82,0.28],[0.82,-0.28],[0.82,0.28]].map(([x,z],i)=><mesh key={i} position={[x,0.04,z]}><cylinderGeometry args={[0.025,0.025,0.09,8]}/>{dm}</mesh>)}
    </group>
  );
  if (t.includes('bed') || t.includes('mattress') || category==='bedroom') return (
    <group>
      <mesh position={[0,0.14,0.1]}><boxGeometry args={[1.9,0.28,2.0]}/>{m}</mesh>
      <mesh position={[0,0.35,0.12]}><boxGeometry args={[1.75,0.22,1.78]}/><meshStandardMaterial color="#F0EDE8" roughness={0.96}/></mesh>
      <mesh position={[0,0.72,-0.88]}><boxGeometry args={[1.88,0.88,0.12]}/>{m}</mesh>
      {[-0.5,0.5].map((x,i)=><mesh key={i} position={[x,0.52,-0.65]}><boxGeometry args={[0.68,0.1,0.45]}/><meshStandardMaterial color="#F8F4EE" roughness={0.95}/></mesh>)}
    </group>
  );
  if (t.includes('table') || t.includes('desk') || category==='tables') return (
    <group>
      <mesh position={[0,0.77,0]}><boxGeometry args={[1.5,0.05,0.72]}/>{m}</mesh>
      {[[-0.66,-0.3],[0.66,-0.3],[-0.66,0.3],[0.66,0.3]].map(([x,z],i)=><mesh key={i} position={[x,0.38,z]}><boxGeometry args={[0.04,0.78,0.04]}/>{dm}</mesh>)}
      <mesh position={[0,0.77,-0.34]}><boxGeometry args={[1.28,0.03,0.06]}/>{dm}</mesh>
    </group>
  );
  if (t.includes('chair') || t.includes('stool') || category==='chairs') return (
    <group>
      <mesh position={[0,0.28,0]}><boxGeometry args={[0.62,0.1,0.58]}/>{m}</mesh>
      <mesh position={[0,0.54,-0.26]}><boxGeometry args={[0.62,0.5,0.1]}/>{m}</mesh>
      {[[-0.28,-0.26],[0.28,-0.26],[-0.28,0.26],[0.28,0.26]].map(([x,z],i)=><mesh key={i} position={[x,0.12,z]}><boxGeometry args={[0.038,0.24,0.038]}/>{dm}</mesh>)}
    </group>
  );
  if (t.includes('wardrobe') || t.includes('cabinet') || t.includes('cupboard')) return (
    <group>
      <mesh position={[0,1.1,0]}><boxGeometry args={[1.8,2.2,0.55]}/>{m}</mesh>
      {[-0.44,0.44].map((x,i)=><mesh key={i} position={[x,1.1,0.29]}><planeGeometry args={[0.82,1.95]}/>{dm}</mesh>)}
      {[-0.1,0.1].map((x,i)=><mesh key={i} position={[x,1.1,0.3]}><cylinderGeometry args={[0.013,0.013,0.1,8]}/><meshStandardMaterial color="#C0B090" roughness={0.25} metalness={0.8}/></mesh>)}
    </group>
  );
  if (t.includes('shelf') || t.includes('bookcase') || t.includes('rack')) return (
    <group>
      <mesh position={[0,1.0,0]}><boxGeometry args={[0.8,2.0,0.35]}/>{m}</mesh>
      {[0.28,0.68,1.1,1.52,1.92].map((y,i)=><mesh key={i} position={[0,y-1.0,0]}><boxGeometry args={[0.77,0.025,0.32]}/>{dm}</mesh>)}
    </group>
  );
  if (t.includes('lamp') || t.includes('light') || t.includes('lantern') || category==='home-decoration') return (
    <group>
      <mesh position={[0,0.04,0]}><cylinderGeometry args={[0.16,0.2,0.08,20]}/>{dm}</mesh>
      <mesh position={[0,0.82,0]}><cylinderGeometry args={[0.015,0.015,1.56,8]}/>{dm}</mesh>
      <mesh position={[0,1.66,0]}><cylinderGeometry args={[0.24,0.17,0.34,22,1,true]}/><meshStandardMaterial color="#F5ECD0" roughness={0.96} side={THREE.DoubleSide}/></mesh>
      <pointLight position={[0,1.6,0]} intensity={1.5} color="#FFE0A0" distance={4} decay={2}/>
    </group>
  );
  /* generic product box */
  return (
    <group>
      <mesh position={[0,0.5,0]} castShadow><boxGeometry args={[1.1,1.0,0.65]}/>{m}</mesh>
      <mesh position={[0,1.04,0]}><boxGeometry args={[1.12,0.04,0.67]}/>{dm}</mesh>
      <mesh position={[0,0,0]}><cylinderGeometry args={[0.55,0.6,0.04,32]}/>{dm}</mesh>
    </group>
  );
}

/* ── main component ───────────────────────────────────────── */
function ProductDetails({ onAddToCart }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product,  setProduct]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [qty,      setQty]      = useState(1);
  const [imgIndex, setImgIndex] = useState(0);
  const [added,    setAdded]    = useState(false);
  const [viewTab,  setViewTab]  = useState('photos'); // 'photos' | '3d'

  useEffect(() => {
    setLoading(true); setImgIndex(0); setViewTab('photos');
    getProductById(id).then(p => { setProduct(p); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading text="Loading product..." />;
  if (!product) return <NotFound message="Product not found" />;

  const images = product.images?.length ? product.images : [product.thumbnail];
  const discount = product.discountPercentage ? Math.round(product.discountPercentage) : 20;
  const originalPrice = Math.round(product.price * (100 / (100 - discount)));

  function handleAddToCart() { onAddToCart(String(product.id), qty); setAdded(true); setTimeout(() => setAdded(false), 2000); }
  function handleBuyNow() { onAddToCart(String(product.id), qty); navigate('/cart'); }

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 pb-28 sm:pb-10 pt-4">
      <p className="text-xs text-gray-400 mb-4">
        <Link to="/" className="hover:underline">Home</Link> /{' '}
        <Link to="/products" className="hover:underline">Products</Link> /{' '}
        <span className="text-gray-700">{product.title}</span>
      </p>

      <div className="flex flex-col sm:flex-row gap-6">
        {/* ── LEFT: Image / 3D viewer ── */}
        <div className="sm:w-2/5">
          {/* Tab switcher */}
          <div className="flex gap-1 mb-2.5">
            <button onClick={() => setViewTab('photos')}
              className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition border ${viewTab==='photos' ? 'bg-green-700 text-white border-green-700' : 'border-gray-200 text-gray-600 hover:border-green-400'}`}>
              📷 Photos
            </button>
            <button onClick={() => setViewTab('3d')}
              className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition border flex items-center justify-center gap-1 ${viewTab==='3d' ? 'bg-green-700 text-white border-green-700' : 'border-gray-200 text-gray-600 hover:border-green-400'}`}>
              🔮 View in 3D
            </button>
          </div>

          {viewTab === 'photos' ? (
            <>
              <div className="relative bg-gray-50 rounded-2xl overflow-hidden aspect-square border border-gray-100">
                <img src={images[imgIndex]} alt={product.title} className="w-full h-full object-contain"/>
                {images.length > 1 && (
                  <>
                    <button onClick={() => setImgIndex(i => (i-1+images.length)%images.length)}
                      className="absolute left-2 top-1/2 -translate-y-1/2 bg-white rounded-full p-1.5 shadow">
                      <FiChevronLeft/>
                    </button>
                    <button onClick={() => setImgIndex(i => (i+1)%images.length)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-white rounded-full p-1.5 shadow">
                      <FiChevronRight/>
                    </button>
                  </>
                )}
              </div>
              {images.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                  {images.map((img, i) => (
                    <button key={i} onClick={() => setImgIndex(i)}
                      className={`shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition ${i===imgIndex?'border-green-600':'border-gray-200'}`}>
                      <img src={img} alt="" className="w-full h-full object-contain"/>
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="relative rounded-2xl overflow-hidden border border-gray-200 shadow-sm"
              style={{height:320, background:'linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)'}}>
              <Canvas camera={{ position:[2.0,1.6,2.0], fov:50, near:0.05, far:60 }} shadows>
                <Suspense fallback={null}>
                  <ambientLight intensity={0.5} color="#FFF5E8"/>
                  <directionalLight position={[3,5,3]} intensity={1.5} color="#FFF8F0" castShadow shadow-mapSize={[512,512]}/>
                  <pointLight position={[-3,3,-2]} intensity={0.6} color="#C0D8FF"/>
                  <AutoRotate>
                    <ProductMesh3D category={product.category} title={product.title}/>
                  </AutoRotate>
                  <mesh rotation={[-Math.PI/2,0,0]} receiveShadow>
                    <planeGeometry args={[10,10]}/><meshStandardMaterial color="#080810" roughness={0.9}/>
                  </mesh>
                </Suspense>
              </Canvas>
              <div className="absolute bottom-2 left-0 right-0 text-center">
                <p className="text-white/50 text-[10px]">Auto-rotating · 3D preview</p>
              </div>
              <div className="absolute top-2 right-2 bg-green-600/80 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                3D LIVE
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT: Info ── */}
        <div className="sm:w-3/5">
          <span className="text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded font-medium capitalize">{product.category}</span>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mt-2 mb-2 leading-tight">{product.title}</h1>
          <div className="flex items-center gap-2 mb-3">
            <span className="bg-green-700 text-white text-xs font-bold px-2 py-0.5 rounded flex items-center gap-1">
              <AiFillStar className="text-xs"/>{product.rating?.toFixed(1)}
            </span>
            <span className="text-gray-500 text-sm">{product.stock} in stock</span>
            <span className="text-gray-300">|</span>
            <span className="text-green-600 text-sm flex items-center gap-1"><MdVerified/> Verified</span>
          </div>
          <div className="bg-gray-50 rounded-xl p-4 mb-4">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-gray-900">₹{product.price?.toLocaleString('en-IN')}</span>
              <span className="text-lg text-gray-400 line-through">₹{originalPrice?.toLocaleString('en-IN')}</span>
              <span className="text-green-700 font-bold text-sm bg-green-100 px-2 py-0.5 rounded">{discount}% OFF</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Inclusive of all taxes</p>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed mb-4">{product.description}</p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mb-4">
            {product.brand            && <><span className="text-gray-500">Brand</span><span className="font-medium text-gray-800">{product.brand}</span></>}
            {product.warrantyInformation && <><span className="text-gray-500">Warranty</span><span className="font-medium text-gray-800">{product.warrantyInformation}</span></>}
            {product.shippingInformation && <><span className="text-gray-500">Shipping</span><span className="font-medium text-gray-800">{product.shippingInformation}</span></>}
          </div>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm font-medium text-gray-700">Qty:</span>
            <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
              <button onClick={() => setQty(q => Math.max(1, q-1))} className="px-3 py-1.5 text-gray-600 hover:bg-gray-100 transition text-lg font-bold">-</button>
              <span className="px-4 py-1.5 font-semibold text-gray-800">{qty}</span>
              <button onClick={() => setQty(q => q+1)} className="px-3 py-1.5 text-gray-600 hover:bg-gray-100 transition text-lg font-bold">+</button>
            </div>
          </div>
          <div className="flex gap-3 mb-4">
            <button onClick={handleAddToCart}
              className={`flex-1 flex items-center justify-center gap-2 border-2 font-bold py-3 rounded-xl transition text-sm ${added ? 'border-green-600 bg-green-50 text-green-700' : 'border-amber-400 bg-amber-400 hover:bg-amber-500 text-gray-900'}`}>
              <FiShoppingCart/>{added ? 'Added!' : 'Add to Cart'}
            </button>
            <button onClick={handleBuyNow}
              className="flex-1 bg-green-700 hover:bg-green-800 text-white font-bold py-3 rounded-xl transition text-sm">
              Buy Now
            </button>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1"><MdLocalShipping className="text-green-600"/> Free Delivery</span>
            <span>↩️ 30-Day Returns</span>
            <span>🔒 Secure Payment</span>
          </div>

          {/* Custom order CTA */}
          <div className="mt-5 bg-gradient-to-r from-amber-50 to-green-50 border border-amber-200 rounded-xl p-4">
            <p className="text-sm font-bold text-gray-800 mb-0.5">Want it custom-made?</p>
            <p className="text-xs text-gray-500 mb-3">Choose your wood, size, polish & get a 3D preview of your custom piece</p>
            <Link to="/custom-order"
              className="inline-block bg-green-700 hover:bg-green-800 text-white text-xs font-bold px-4 py-2 rounded-lg transition">
              🎨 Custom Order with 3D Preview →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
