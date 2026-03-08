import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  signInWithCustomToken, 
  onAuthStateChanged, 
  signOut 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  where, 
  serverTimestamp,
  increment,
  orderBy
} from 'firebase/firestore';
import { 
  LayoutGrid, 
  ShoppingCart, 
  Users, 
  FileBarChart, 
  Wallet, 
  Settings, 
  Plus, 
  Search, 
  Trash2, 
  Edit, 
  LogOut, 
  Languages, 
  ChevronRight, 
  UserPlus,
  MinusCircle,
  PlusCircle,
  CreditCard,
  CheckCircle2,
  X,
  History,
  Info,
  ArrowUpDown
} from 'lucide-react';

// --- Firebase Configuration ---
const firebaseConfig = JSON.parse(__firebase_config);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'nay-n-nay-pos';

const translations = {
  en: {
    app_name: "Nay N Nay POS",
    purchase: "Purchase",
    sale: "Sale",
    customer: "Customer",
    expense: "Expense",
    report: "Report",
    system: "System",
    add_product: "Add Product",
    product_name: "Product Name",
    cost: "Cost",
    sell_price: "Sell Price",
    quantity: "Quantity",
    expiry_date: "Expiry Date",
    search: "Search...",
    total_sale: "Sale Amount",
    service_fee: "Service Fee",
    grand_total: "Grand Total",
    net_profit: "Net Profit",
    pay: "Payment",
    paid: "Paid",
    unpaid: "Unpaid",
    balance: "Balance",
    best_selling: "Best Selling",
    inventory: "Inventory",
    logout: "Logout",
    language: "Language",
    diagnosis: "Diagnosis",
    save: "Save",
    cancel: "Cancel",
    stock_err: "Out of Stock!",
    pay_now: "Pay Now"
  },
  mm: {
    app_name: "နေနေ POS",
    purchase: "ဝယ်ယူမှု",
    sale: "ရောင်းချမှု",
    customer: "ဖောက်သည်",
    expense: "အသုံးစရိတ်",
    report: "အစီရင်ခံစာ",
    system: "စနစ်",
    add_product: "ပစ္စည်းထည့်ရန်",
    product_name: "ပစ္စည်းအမည်",
    cost: "ရင်းဈေး",
    sell_price: "ရောင်းဈေး",
    quantity: "အရေအတွက်",
    expiry_date: "သက်တမ်းကုန်ရက်",
    search: "ရှာဖွေရန်...",
    total_sale: "ရောင်းရငွေ",
    service_fee: "ဝန်ဆောင်ခ",
    grand_total: "စုစုပေါင်းရောင်းရငွေ",
    net_profit: "အသားတင်အမြတ်",
    pay: "ပေးချေမှု",
    paid: "ပေးချေပြီး",
    unpaid: "မပေးရသေး",
    balance: "လက်ကျန်ငွေ",
    best_selling: "အရောင်းရဆုံး",
    inventory: "လက်ကျန်စာရင်း",
    logout: "ထွက်ရန်",
    language: "ဘာသာစကား",
    diagnosis: "ရောဂါအမည်",
    save: "သိမ်းမည်",
    cancel: "ပယ်ဖျက်",
    stock_err: "ပစ္စည်းမလုံလောက်ပါ",
    pay_now: "ငွေပေးချေမည်"
  }
};

const neumorphic = "bg-[#f8e8e8] shadow-[6px_6px_12px_#d3c5c5,-6px_-6px_12px_#ffffff] rounded-2xl";
const neumorphicInset = "bg-[#f8e8e8] shadow-[inset_4px_4px_8px_#d3c5c5,inset_-4px_-4px_8px_#ffffff] rounded-xl";
const neumorphicButton = "active:shadow-[inset_4px_4px_8px_#d3c5c5,inset_-4px_-4px_8px_#ffffff] transition-all duration-200";

const App = () => {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('purchase');
  const [lang, setLang] = useState('mm');
  const [loading, setLoading] = useState(true);

  // Data
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [expenses, setExpenses] = useState([]);

  // UI States
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [serviceFeeInput, setServiceFeeInput] = useState("");
  const [payAmountInput, setPayAmountInput] = useState("");
  const [customerPayInputs, setCustomerPayInputs] = useState({});
  const [viewingCustomer, setViewingCustomer] = useState(null);
  const [customerSort, setCustomerSort] = useState('name'); // 'name' or 'balance'

  const t = translations[lang];

  useEffect(() => {
    const initAuth = async () => {
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        await signInWithCustomToken(auth, __initial_auth_token);
      } else {
        await signInAnonymously(auth);
      }
    };
    initAuth();
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    const pColl = collection(db, 'artifacts', appId, 'public', 'data', 'products');
    const sColl = collection(db, 'artifacts', appId, 'public', 'data', 'sales');
    const cColl = collection(db, 'artifacts', appId, 'public', 'data', 'customers');
    const eColl = collection(db, 'artifacts', appId, 'public', 'data', 'expenses');

    const unsubP = onSnapshot(pColl, (s) => setProducts(s.docs.map(d => ({id: d.id, ...d.data()}))));
    const unsubS = onSnapshot(sColl, (s) => setSales(s.docs.map(d => ({id: d.id, ...d.data()}))));
    const unsubC = onSnapshot(cColl, (s) => setCustomers(s.docs.map(d => ({id: d.id, ...d.data()}))));
    const unsubE = onSnapshot(eColl, (s) => setExpenses(s.docs.map(d => ({id: d.id, ...d.data()}))));

    return () => { unsubP(); unsubS(); unsubC(); unsubE(); };
  }, [user]);

  // Derived Calculations
  const cartSubtotal = useMemo(() => cart.reduce((a, i) => a + (i.sellPrice * (i.orderQty || 0)), 0), [cart]);
  const currentServiceFee = parseFloat(serviceFeeInput) || 0;
  const grandTotal = cartSubtotal + currentServiceFee;
  const currentPay = parseFloat(payAmountInput) || 0;
  const balanceDue = grandTotal - currentPay > 0 ? grandTotal - currentPay : 0;

  const handleConfirmSale = async () => {
    if (!selectedCustomer || cart.length === 0) return;
    
    // Final stock check
    for (const item of cart) {
      const prod = products.find(p => p.id === item.id);
      if (!prod || prod.quantity < item.orderQty) {
        alert(`${item.name} ${t.stock_err}`);
        return;
      }
    }

    const saleData = {
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      items: cart,
      subtotal: cartSubtotal,
      serviceFee: currentServiceFee,
      grandTotal: grandTotal,
      paidAmount: currentPay,
      balance: balanceDue,
      status: balanceDue <= 0 ? 'paid' : 'unpaid',
      date: new Date().toISOString(),
      timestamp: serverTimestamp()
    };

    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'sales'), saleData);
      
      // Update inventory
      for (const item of cart) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', item.id), {
          quantity: increment(-item.orderQty)
        });
      }

      // Update customer
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'customers', selectedCustomer.id), {
        totalSpent: increment(grandTotal),
        totalBalance: increment(balanceDue)
      });

      setCart([]);
      setSelectedCustomer(null);
      setServiceFeeInput("");
      setPayAmountInput("");
      alert("အရောင်းမှတ်တမ်း သိမ်းဆည်းပြီးပါပြီ။");
    } catch (e) {
      alert("Error saving sale.");
    }
  };

  const checkStatusColor = (p) => {
    const today = new Date();
    const exp = new Date(p.expiryDate);
    const threeMonths = new Date();
    threeMonths.setMonth(today.getMonth() + 3);

    const isExpiring = exp < threeMonths;
    const isLow = p.quantity < 10;

    if (isExpiring && isLow) return "bg-gradient-to-r from-yellow-300 to-red-400";
    if (isExpiring) return "bg-yellow-200 border-l-4 border-yellow-500";
    if (isLow) return "bg-red-100 border-l-4 border-red-500";
    return "bg-white/50";
  };

  if (loading) return <div className="h-screen flex items-center justify-center bg-[#f8e8e8] font-bold">Loading Nay N Nay POS...</div>;

  return (
    <div className="min-h-screen bg-[#f8e8e8] text-gray-800 p-2 md:p-6 font-sans overflow-x-hidden">
      
      {/* HEADER */}
      <header className={`mb-6 p-4 ${neumorphic} flex flex-col md:flex-row justify-between items-center gap-4`}>
        <h1 className="text-2xl font-black text-red-600 flex items-center gap-2">
          <LayoutGrid className="w-8 h-8" /> {t.app_name}
        </h1>
        <nav className="flex flex-wrap justify-center gap-2">
          {[
            {id: 'purchase', icon: <Plus className="w-4 h-4"/>, label: t.purchase},
            {id: 'sale', icon: <ShoppingCart className="w-4 h-4"/>, label: t.sale},
            {id: 'customer', icon: <Users className="w-4 h-4"/>, label: t.customer},
            {id: 'expense', icon: <Wallet className="w-4 h-4"/>, label: t.expense},
            {id: 'report', icon: <FileBarChart className="w-4 h-4"/>, label: t.report},
            {id: 'system', icon: <Settings className="w-4 h-4"/>, label: t.system}
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${activeTab === tab.id ? 'bg-red-500 text-white shadow-inner' : 'text-gray-500 hover:bg-red-50'}`}>
              {tab.icon} <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </nav>
        <button onClick={() => setLang(lang === 'mm' ? 'en' : 'mm')} className={`p-3 ${neumorphic} ${neumorphicButton} rounded-full text-red-600 font-bold uppercase text-xs`}>
          {lang}
        </button>
      </header>

      <main className="max-w-7xl mx-auto">
        
        {/* PURCHASE */}
        {activeTab === 'purchase' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className={`p-6 ${neumorphic}`}>
              <h2 className="text-xl font-black mb-4 text-red-500 flex items-center gap-2"><Plus/> {t.add_product}</h2>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const f = new FormData(e.target);
                await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'products'), {
                  name: f.get('name'), cost: parseFloat(f.get('cost')) || 0, sellPrice: parseFloat(f.get('sellPrice')) || 0,
                  quantity: parseInt(f.get('quantity')) || 0, expiryDate: f.get('exp'), createdAt: serverTimestamp()
                });
                e.target.reset();
              }} className="space-y-4">
                <input name="name" required placeholder={t.product_name} className={`w-full p-4 ${neumorphicInset} outline-none font-bold`} />
                <div className="grid grid-cols-2 gap-4">
                  <input name="cost" type="number" placeholder={t.cost} className={`w-full p-4 ${neumorphicInset} outline-none`} />
                  <input name="sellPrice" type="number" placeholder={t.sell_price} className={`w-full p-4 ${neumorphicInset} outline-none`} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input name="quantity" type="number" placeholder={t.quantity} className={`w-full p-4 ${neumorphicInset} outline-none`} />
                  <input name="exp" type="date" className={`w-full p-4 ${neumorphicInset} outline-none text-gray-400`} />
                </div>
                <button type="submit" className={`w-full py-4 bg-red-500 text-white font-black rounded-xl ${neumorphicButton} text-lg shadow-lg`}>{t.save}</button>
              </form>
            </div>
            <div className={`lg:col-span-2 p-6 ${neumorphic}`}>
               <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-black text-red-500">{t.inventory}</h2>
                  <div className={`flex items-center px-4 ${neumorphicInset} w-64`}>
                    <Search className="w-4 h-4 text-gray-400 mr-2" />
                    <input placeholder={t.search} className="bg-transparent w-full py-2 outline-none" onChange={(e) => setSearchTerm(e.target.value)} />
                  </div>
               </div>
               <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                  {products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase())).sort((a,b) => a.name.localeCompare(b.name)).map(p => (
                    <div key={p.id} className={`p-4 rounded-xl flex items-center justify-between shadow-sm ${checkStatusColor(p)}`}>
                       <div className="flex-1">
                          <h3 className="font-bold text-lg">{p.name}</h3>
                          <div className="flex gap-4 text-sm font-medium text-gray-500">
                             <span>Qty: <span className="text-red-600 font-black">{p.quantity}</span></span>
                             <span>Price: <span className="text-black font-black">{p.sellPrice.toLocaleString()}</span></span>
                             <span className="hidden sm:inline">Exp: {p.expiryDate}</span>
                          </div>
                       </div>
                       <button onClick={() => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', p.id))} className="p-2 text-red-300 hover:text-red-500 transition-colors"><Trash2 className="w-5 h-5"/></button>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        )}

        {/* SALE */}
        {activeTab === 'sale' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className={`lg:col-span-2 p-6 ${neumorphic}`}>
              <div className="flex gap-4 mb-6">
                 <select className={`flex-1 p-4 ${neumorphicInset} outline-none font-black`} onChange={(e) => setSelectedCustomer(customers.find(c => c.id === e.target.value))} value={selectedCustomer?.id || ""}>
                    <option value="">-- Select Customer --</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                 </select>
                 <div className={`flex items-center px-4 ${neumorphicInset} flex-1`}>
                    <Search className="w-4 h-4 text-gray-400 mr-2" />
                    <input placeholder="Search products..." className="bg-transparent w-full py-2 outline-none" onChange={(e) => setSearchTerm(e.target.value)} />
                 </div>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6 max-h-[250px] overflow-y-auto p-1 custom-scrollbar">
                {products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) && p.quantity > 0).map(p => (
                  <button key={p.id} onClick={() => {
                    const ex = cart.find(i => i.id === p.id);
                    if (ex) {
                      if (ex.orderQty < p.quantity) setCart(cart.map(i => i.id === p.id ? {...i, orderQty: i.orderQty + 1} : i));
                    } else {
                      setCart([...cart, {...p, orderQty: 1}]);
                    }
                  }} className={`p-4 text-left ${neumorphic} ${neumorphicButton} border-2 border-transparent hover:border-red-300`}>
                    <div className="font-bold truncate">{p.name}</div>
                    <div className="text-red-600 font-black">{p.sellPrice.toLocaleString()}</div>
                    <div className="text-[10px] font-bold text-gray-400">Stock: {p.quantity}</div>
                  </button>
                ))}
              </div>

              <div className={`p-4 ${neumorphicInset} min-h-[300px]`}>
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-xs text-gray-400 border-b border-red-100 uppercase font-black">
                      <th className="pb-2">Items</th>
                      <th className="pb-2 text-center">Qty</th>
                      <th className="pb-2 text-right">Price</th>
                      <th className="pb-2 text-right">Total</th>
                      <th className="pb-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.map(item => (
                      <tr key={item.id} className="border-b border-red-50 last:border-0 font-bold">
                        <td className="py-3 text-sm">{item.name}</td>
                        <td className="py-3">
                          <input type="number" value={item.orderQty} className="w-16 p-1 text-center bg-white/60 rounded shadow-inner outline-none text-red-600" onChange={(e) => {
                            const val = parseInt(e.target.value) || 0;
                            const limit = products.find(p => p.id === item.id)?.quantity || 0;
                            setCart(cart.map(i => i.id === item.id ? {...i, orderQty: val > limit ? limit : val} : i));
                          }} />
                        </td>
                        <td className="py-3 text-right">{item.sellPrice.toLocaleString()}</td>
                        <td className="py-3 text-right">{(item.sellPrice * item.orderQty).toLocaleString()}</td>
                        <td className="py-3 text-right"><button onClick={() => setCart(cart.filter(i => i.id !== item.id))} className="text-red-300 hover:text-red-600"><Trash2 className="w-4 h-4"/></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={`p-6 ${neumorphic} h-fit space-y-4`}>
              <h2 className="text-xl font-black text-red-500 border-b pb-2">Checkout</h2>
              <div className="flex justify-between font-bold"><span>{t.total_sale}</span><span>{cartSubtotal.toLocaleString()}</span></div>
              <div>
                <label className="text-xs font-black text-gray-400 block mb-1 uppercase">{t.service_fee}</label>
                <input type="number" value={serviceFeeInput} onChange={(e) => setServiceFeeInput(e.target.value)} className={`w-full p-4 ${neumorphicInset} outline-none font-black text-blue-600`} />
              </div>
              <div className="p-4 rounded-2xl bg-gradient-to-br from-red-500 to-red-600 text-white shadow-xl">
                 <div className="text-xs font-black uppercase mb-1">{t.grand_total}</div>
                 <div className="text-3xl font-black">{grandTotal.toLocaleString()}</div>
              </div>
              <div>
                <label className="text-xs font-black text-gray-400 block mb-1 uppercase">{t.pay}</label>
                <input type="number" value={payAmountInput} onChange={(e) => setPayAmountInput(e.target.value)} className={`w-full p-4 ${neumorphicInset} outline-none text-2xl font-black text-green-600`} />
              </div>
              <div className="flex justify-between font-bold px-2">
                 <span className="text-gray-400 uppercase text-xs">{t.balance}</span>
                 <span className={balanceDue > 0 ? "text-orange-500" : "text-green-600"}>{balanceDue.toLocaleString()}</span>
              </div>
              <button onClick={handleConfirmSale} disabled={!selectedCustomer || cart.length === 0} className={`w-full py-5 bg-red-600 text-white font-black rounded-2xl ${neumorphicButton} disabled:opacity-30 text-xl shadow-lg`}>အတည်ပြုမည်</button>
            </div>
          </div>
        )}

        {/* CUSTOMER */}
        {activeTab === 'customer' && (
          <div className="space-y-6">
             <div className={`p-6 ${neumorphic} flex flex-col md:flex-row justify-between items-center gap-4`}>
                <h2 className="text-2xl font-black text-red-500 flex items-center gap-2"><Users/> {t.customer}</h2>
                <div className="flex gap-4">
                  <div className={`flex items-center px-4 ${neumorphicInset} w-64`}>
                    <Search className="w-4 h-4 text-gray-400 mr-2" />
                    <input placeholder="Search customer..." className="bg-transparent w-full py-2 outline-none" onChange={(e) => setSearchTerm(e.target.value)} />
                  </div>
                  <button onClick={() => setCustomerSort(customerSort === 'name' ? 'balance' : 'name')} className={`p-3 ${neumorphic} ${neumorphicButton} text-red-500`}><ArrowUpDown className="w-5 h-5"/></button>
                </div>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className={`p-6 ${neumorphic} h-fit`}>
                   <h3 className="font-black text-gray-400 text-xs uppercase mb-4 tracking-widest">Register New</h3>
                   <form onSubmit={async (e) => {
                     e.preventDefault();
                     const f = new FormData(e.target);
                     await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'customers'), {
                       name: f.get('name'), age: f.get('age'), gender: f.get('gender'), phones: [f.get('p1')], diagnosis: f.get('diag'),
                       totalSpent: 0, totalBalance: 0, createdAt: serverTimestamp()
                     });
                     e.target.reset();
                   }} className="space-y-4">
                      <input name="name" required placeholder="Name" className={`w-full p-4 ${neumorphicInset} outline-none font-bold`} />
                      <div className="grid grid-cols-2 gap-4">
                        <input name="age" placeholder="Age" className={`w-full p-4 ${neumorphicInset} outline-none`} />
                        <select name="gender" className={`w-full p-4 ${neumorphicInset} outline-none font-bold`}><option value="Male">Male</option><option value="Female">Female</option></select>
                      </div>
                      <input name="p1" placeholder="Phone Number" className={`w-full p-4 ${neumorphicInset} outline-none`} />
                      <textarea name="diag" placeholder={t.diagnosis} className={`w-full p-4 ${neumorphicInset} outline-none h-24`} />
                      <button className={`w-full py-4 bg-red-500 text-white font-black rounded-xl ${neumorphicButton}`}>Save Customer</button>
                   </form>
                </div>
                <div className="lg:col-span-2 space-y-4">
                   {customers.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase())).sort((a,b) => customerSort === 'name' ? a.name.localeCompare(b.name) : b.totalBalance - a.totalBalance).map(c => (
                     <div key={c.id} className={`p-6 ${neumorphic} flex flex-col gap-4`}>
                        <div className="flex justify-between items-center">
                           <div>
                              <div className="flex items-center gap-2"><span className="font-black text-xl text-red-600">{c.name}</span><span className="text-xs font-bold bg-white/60 px-2 rounded-full">{c.age}Y</span></div>
                              <p className="text-sm text-gray-500 font-medium italic truncate max-w-xs">{c.diagnosis}</p>
                           </div>
                           <div className="text-right">
                              <div className="text-[10px] font-black text-gray-400 uppercase">Balance</div>
                              <div className={`text-2xl font-black ${c.totalBalance > 0 ? 'text-orange-500' : 'text-green-600'}`}>{c.totalBalance.toLocaleString()}</div>
                           </div>
                        </div>
                        <div className="flex gap-2">
                           {c.totalBalance > 0 && (
                             <div className={`flex-1 flex gap-2 p-2 ${neumorphicInset} bg-red-50/30`}>
                                <input type="number" value={customerPayInputs[c.id] || ""} onChange={(e) => setCustomerPayInputs({...customerPayInputs, [c.id]: e.target.value})} className="flex-1 bg-transparent p-2 outline-none font-black text-green-600" placeholder="Pay amount..." />
                                <button onClick={() => {
                                  const amt = parseFloat(customerPayInputs[c.id]) || 0;
                                  if (amt <= 0) return;
                                  updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'customers', c.id), { totalBalance: increment(-amt) });
                                  setCustomerPayInputs({...customerPayInputs, [c.id]: ""});
                                }} className={`px-4 bg-green-500 text-white rounded-lg font-black ${neumorphicButton}`}><CheckCircle2 className="w-5 h-5"/></button>
                             </div>
                           )}
                           <button onClick={() => setViewingCustomer(c)} className={`p-4 ${neumorphic} ${neumorphicButton} font-bold text-gray-500`}><History className="w-5 h-5"/></button>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        )}

        {/* CUSTOMER HISTORY MODAL */}
        {viewingCustomer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <div className={`w-full max-w-2xl max-h-[85vh] overflow-hidden ${neumorphic} flex flex-col`}>
               <div className="p-6 border-b border-red-100 flex justify-between items-center">
                  <h2 className="text-2xl font-black text-red-600">{viewingCustomer.name}'s Records</h2>
                  <button onClick={() => setViewingCustomer(null)} className="p-2 text-gray-400 hover:text-red-500"><X/></button>
               </div>
               <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                  {sales.filter(s => s.customerId === viewingCustomer.id).sort((a,b) => new Date(b.date) - new Date(a.date)).map(s => (
                    <div key={s.id} className={`p-4 ${neumorphicInset}`}>
                       <div className="flex justify-between mb-2">
                          <span className="text-xs font-black text-gray-400">{new Date(s.date).toLocaleString()}</span>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${s.status === 'paid' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>{s.status.toUpperCase()}</span>
                       </div>
                       <div className="space-y-1">
                          {s.items.map((i, idx) => <div key={idx} className="flex justify-between text-sm font-bold"><span>{i.name} x {i.orderQty}</span><span>{(i.sellPrice * i.orderQty).toLocaleString()}</span></div>)}
                       </div>
                       <div className="mt-2 pt-2 border-t flex justify-between font-black"><span className="text-gray-400 text-xs">GRAND TOTAL</span><span className="text-red-600">{(s.grandTotal || 0).toLocaleString()}</span></div>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        )}

        {/* REPORT */}
        {activeTab === 'report' && (
          <div className="space-y-8">
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  {label: "Total Sales", val: sales.reduce((a, b) => a + (b.grandTotal || 0), 0), color: 'text-red-600'},
                  {label: "Net Profit", val: sales.reduce((a, b) => a + ((b.grandTotal || 0) - b.items.reduce((acc, i) => acc + ((i.cost || 0) * (i.orderQty || 0)), 0)), 0), color: 'text-green-600'},
                  {label: "Expenses", val: expenses.reduce((a, b) => a + (b.amount || 0), 0), color: 'text-gray-600'},
                  {label: "Service Fee", val: sales.reduce((a, b) => a + (b.serviceFee || 0), 0), color: 'text-blue-500'}
                ].map(c => (
                  <div key={c.label} className={`p-6 ${neumorphic} text-center`}>
                     <div className="text-[10px] font-black text-gray-400 uppercase mb-1">{c.label}</div>
                     <div className={`text-2xl font-black ${c.color}`}>{c.val.toLocaleString()}</div>
                  </div>
                ))}
             </div>
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className={`p-6 ${neumorphic}`}>
                   <h3 className="text-lg font-black mb-4 flex items-center gap-2 text-red-500"><ShoppingCart/> Best Selling (Top 10)</h3>
                   <div className="space-y-4">
                      {Object.entries(sales.reduce((acc, s) => { s.items.forEach(i => acc[i.name] = (acc[i.name] || 0) + i.orderQty); return acc; }, {})).sort((a,b) => b[1] - a[1]).slice(0, 10).map(([n, q], idx) => (
                        <div key={n} className="flex items-center justify-between p-4 bg-white/50 rounded-2xl border-l-4 border-red-500 shadow-sm">
                           <div className="flex items-center gap-3"><span className="w-8 h-8 flex items-center justify-center bg-red-500 text-white rounded-full text-xs font-black">{idx+1}</span><span className="font-bold">{n}</span></div>
                           <span className="font-black text-red-600">{q} units</span>
                        </div>
                      ))}
                   </div>
                </div>
                <div className={`p-6 ${neumorphic}`}>
                   <h3 className="text-lg font-black mb-4 flex items-center gap-2 text-orange-500"><Wallet/> Expense Overview</h3>
                   <div className="space-y-4">
                      {expenses.slice(-5).reverse().map(e => (
                        <div key={e.id} className="flex justify-between items-center p-4 bg-white/50 rounded-2xl border-l-4 border-orange-400">
                           <div className="font-bold">{e.title}<div className="text-[10px] text-gray-400">{e.date}</div></div>
                           <span className="text-red-500 font-black">-{e.amount.toLocaleString()}</span>
                        </div>
                      ))}
                   </div>
                </div>
             </div>
          </div>
        )}

        {/* EXPENSE */}
        {activeTab === 'expense' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className={`p-6 ${neumorphic} h-fit`}>
                <h2 className="text-xl font-bold mb-4 text-red-500 flex items-center gap-2"><Wallet/> Record Expense</h2>
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  const f = new FormData(e.target);
                  await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'expenses'), {
                    title: f.get('title'), amount: parseFloat(f.get('amount')) || 0, deductProfit: f.get('deduct') === 'on', date: new Date().toLocaleDateString(), createdAt: serverTimestamp()
                  });
                  e.target.reset();
                }} className="space-y-4">
                   <input name="title" required placeholder="Description" className={`w-full p-4 ${neumorphicInset} outline-none font-bold`} />
                   <input name="amount" type="number" required placeholder="Amount" className={`w-full p-4 ${neumorphicInset} outline-none`} />
                   <div className="flex items-center gap-3 p-3 bg-white/40 rounded-xl"><input type="checkbox" name="deduct" id="deduct" className="w-6 h-6 accent-red-500"/><label htmlFor="deduct" className="text-sm font-black">Deduct from Profit?</label></div>
                   <button type="submit" className={`w-full py-4 bg-red-500 text-white font-black rounded-xl shadow-lg`}>Save Expense</button>
                </form>
             </div>
             <div className={`md:col-span-2 p-6 ${neumorphic}`}>
                <h2 className="text-xl font-bold mb-6 text-red-500">History</h2>
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                   {expenses.sort((a,b) => b.createdAt - a.createdAt).map(e => (
                     <div key={e.id} className={`p-4 flex justify-between items-center ${neumorphicInset}`}>
                        <div><div className="font-black">{e.title}</div><div className="text-xs text-gray-400">{e.date}</div></div>
                        <div className="flex items-center gap-4"><span className="font-black text-xl text-red-600">-{e.amount.toLocaleString()}</span><button onClick={() => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'expenses', e.id))}><Trash2 className="w-4 h-4 text-red-300"/></button></div>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        )}

        {/* SYSTEM */}
        {activeTab === 'system' && (
          <div className="max-w-md mx-auto py-10 space-y-6">
            <div className={`p-10 ${neumorphic} text-center`}>
               <div className="w-24 h-24 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl"><Settings className="w-12 h-12 text-white animate-spin-slow" /></div>
               <h2 className="text-3xl font-black mb-8">System Settings</h2>
               <div className="space-y-4">
                  <button onClick={() => setLang(lang === 'mm' ? 'en' : 'mm')} className={`w-full p-5 ${neumorphic} flex justify-between font-black items-center`}><div className="flex items-center gap-3"><Languages className="text-blue-500"/> {t.language}</div><span className="text-red-500 bg-red-50 px-4 py-1 rounded-full text-xs uppercase">{lang}</span></button>
                  <button onClick={() => signOut(auth)} className={`w-full p-5 ${neumorphic} flex justify-between font-black text-red-500 items-center`}><div className="flex items-center gap-3"><LogOut/> {t.logout}</div><ChevronRight/></button>
               </div>
            </div>
            <div className="text-center font-black text-gray-400 text-[10px] uppercase tracking-widest">© 2026 NAY N NAY POS • V1.0.0</div>
          </div>
        )}
      </main>

      <style>{`
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin-slow { animation: spin-slow 10s linear infinite; }
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #f87171; border-radius: 10px; }
        input::-webkit-outer-spin-button, input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
      `}</style>
    </div>
  );
};

export default App;

