import { useEffect, useMemo, useState } from 'react'
import {
  LayoutDashboard, ReceiptText, Tags, Wallet, Plus, Search, Trash2,
  Pencil, ArrowUpRight, ArrowDownRight, CalendarDays, CircleDollarSign,
  Menu, X, RefreshCw, ChartNoAxesCombined, LogOut, LockKeyhole
} from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  PieChart, Pie, Cell
} from 'recharts'
import api from './api'

const money = value => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0
}).format(Number(value || 0))

const today = () => new Date().toISOString().slice(0, 10)
const monthNow = () => new Date().toISOString().slice(0, 7)
const COLORS = ['#6558d3', '#22a78a', '#f2a93b', '#e47777', '#5794d6', '#9b72cf']


export default function App() {
  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem('pennywise_token')
    return token ? { token, name: localStorage.getItem('pennywise_name') || 'Account', email: localStorage.getItem('pennywise_email') || '' } : null
  })
  if (!auth) return <AuthScreen onAuthenticated={data => {
    localStorage.setItem('pennywise_token', data.token)
    localStorage.setItem('pennywise_name', data.name)
    localStorage.setItem('pennywise_email', data.email)
    setAuth(data)
  }} />
  return <ExpenseApp auth={auth} onLogout={() => {
    localStorage.removeItem('pennywise_token')
    localStorage.removeItem('pennywise_name')
    localStorage.removeItem('pennywise_email')
    setAuth(null)
  }} />
}

function ExpenseApp({ auth, onLogout }) {
  const [page, setPage] = useState('Dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [categories, setCategories] = useState([])
  const [expenses, setExpenses] = useState([])
  const [summary, setSummary] = useState({})
  const [monthly, setMonthly] = useState([])
  const [breakdown, setBreakdown] = useState([])
  const [budgets, setBudgets] = useState([])
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [expenseModal, setExpenseModal] = useState(false)
  const [categoryModal, setCategoryModal] = useState(false)
  const [budgetModal, setBudgetModal] = useState(false)
  const [editingExpense, setEditingExpense] = useState(null)
  const [editingCategory, setEditingCategory] = useState(null)

  const [expenseForm, setExpenseForm] = useState({
    description: '', amount: '', expenseDate: today(), categoryId: ''
  })
  const [categoryName, setCategoryName] = useState('')
  const [budgetForm, setBudgetForm] = useState({ month: monthNow(), amount: '' })

  const flash = message => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 3200)
  }

  async function loadAll() {
    setLoading(true)
    try {
      const [c, e, s, m, b, bu] = await Promise.all([
        api.get('/categories'), api.get('/expenses'), api.get('/dashboard/summary'),
        api.get('/dashboard/monthly'), api.get('/dashboard/categories'), api.get('/budgets')
      ])
      setCategories(c.data)
      setExpenses(e.data)
      setSummary(s.data)
      setMonthly(m.data.map(x => ({
        label: new Date(Number(x.year), Number(x.month) - 1).toLocaleString('en', { month: 'short' }),
        amount: Number(x.amount)
      })))
      setBreakdown(b.data.map(x => ({ name: x.category, value: Number(x.amount) })))
      setBudgets(bu.data)
    } catch (error) {
      flash(error.response?.data?.message || 'Could not connect to backend. Is Spring Boot running?')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadAll() }, [])

  const filteredExpenses = useMemo(() => expenses.filter(e =>
    `${e.description} ${e.categoryName}`.toLowerCase().includes(search.toLowerCase())
  ), [expenses, search])

  const currentBudget = budgets.find(b =>
    `${b.year}-${String(b.month).padStart(2, '0')}` === monthNow()
  )
  const spent = Number(summary.monthlyExpenses || 0)
  const budget = Number(summary.monthlyBudget || 0)
  const progress = budget > 0 ? Math.min(100, spent / budget * 100) : 0

  function openExpense(expense = null) {
    setEditingExpense(expense)
    setExpenseForm(expense ? {
      description: expense.description,
      amount: expense.amount,
      expenseDate: expense.expenseDate,
      categoryId: String(expense.categoryId)
    } : { description: '', amount: '', expenseDate: today(), categoryId: categories[0]?.id ? String(categories[0].id) : '' })
    setExpenseModal(true)
  }

  async function saveExpense(event) {
    event.preventDefault()
    const payload = { ...expenseForm, amount: Number(expenseForm.amount), categoryId: Number(expenseForm.categoryId) }
    try {
      if (editingExpense) await api.put(`/expenses/${editingExpense.id}`, payload)
      else await api.post('/expenses', payload)
      setExpenseModal(false)
      flash(editingExpense ? 'Expense updated' : 'Expense added')
      await loadAll()
    } catch (error) { flash(error.response?.data?.message || 'Unable to save expense') }
  }

  async function removeExpense(id) {
    if (!window.confirm('Delete this expense?')) return
    try { await api.delete(`/expenses/${id}`); flash('Expense deleted'); await loadAll() }
    catch (error) { flash(error.response?.data?.message || 'Unable to delete expense') }
  }

  function openCategory(category = null) {
    setEditingCategory(category)
    setCategoryName(category?.name || '')
    setCategoryModal(true)
  }

  async function saveCategory(event) {
    event.preventDefault()
    try {
      if (editingCategory) await api.put(`/categories/${editingCategory.id}`, { name: categoryName })
      else await api.post('/categories', { name: categoryName })
      setCategoryModal(false); flash('Category saved'); await loadAll()
    } catch (error) { flash(error.response?.data?.message || 'Unable to save category') }
  }

  async function removeCategory(id) {
    if (!window.confirm('Delete this category? Categories used by expenses cannot be deleted.')) return
    try { await api.delete(`/categories/${id}`); flash('Category deleted'); await loadAll() }
    catch (error) { flash(error.response?.data?.message || 'Unable to delete category') }
  }

  async function saveBudget(event) {
    event.preventDefault()
    const [year, month] = budgetForm.month.split('-').map(Number)
    try {
      await api.put(`/budgets/${year}/${month}`, { amount: Number(budgetForm.amount) })
      setBudgetModal(false); flash('Monthly budget saved'); await loadAll()
    } catch (error) { flash(error.response?.data?.message || 'Unable to save budget') }
  }

  const nav = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Expenses', icon: ReceiptText },
    { name: 'Categories', icon: Tags },
    { name: 'Budgets', icon: Wallet }
  ]

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><CircleDollarSign size={22}/></div><span>Pennywise</span><button className="mobile-close" onClick={() => setMobileOpen(false)}><X/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{nav.map(item => <button key={item.name} className={`nav-item ${page === item.name ? 'active' : ''}`} onClick={() => { setPage(item.name); setMobileOpen(false) }}><item.icon size={18}/><span>{item.name}</span>{page === item.name && <span className="nav-dot"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><ChartNoAxesCombined size={18}/></div><strong>Stay on track</strong><p>Small steps today make a healthier financial future.</p></div><div className="profile"><div className="avatar">P</div><div><strong>{auth.name}</strong><small>{auth.email}</small></div></div></div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <button className="hamburger" onClick={() => setMobileOpen(true)}><Menu/></button>
        <div className="breadcrumb">Workspace <span>/</span> <strong>{page}</strong></div>
        <div className="top-actions"><span className="today-label"><CalendarDays size={15}/> {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span><button className="icon-btn" onClick={loadAll} title="Refresh"><RefreshCw size={17}/></button><button className="logout-btn" onClick={onLogout}><LogOut size={15}/> Logout</button></div>
      </header>

      <div className="content">
        {page === 'Dashboard' && <Dashboard summary={summary} spent={spent} budget={budget} progress={progress} monthly={monthly} breakdown={breakdown} expenses={expenses} onAdd={() => openExpense()} onBudget={() => { setBudgetForm({ month: monthNow(), amount: currentBudget?.amount || '' }); setBudgetModal(true) }} onExpenses={() => setPage('Expenses')}/>}
        {page === 'Expenses' && <section>
          <PageHeading eyebrow="TRANSACTIONS" title="Expense history" subtitle="Track, review and manage all your spending." action={<button className="primary-btn" onClick={() => openExpense()}><Plus size={17}/> Add expense</button>}/>
          <div className="panel"><div className="panel-toolbar"><div className="search-box"><Search size={17}/><input placeholder="Search description or category..." value={search} onChange={e => setSearch(e.target.value)}/></div><span className="muted">{filteredExpenses.length} transactions</span></div><ExpenseTable expenses={filteredExpenses} onEdit={openExpense} onDelete={removeExpense}/></div>
        </section>}
        {page === 'Categories' && <section>
          <PageHeading eyebrow="ORGANIZATION" title="Categories" subtitle="Organize your expenses into meaningful groups." action={<button className="primary-btn" onClick={() => openCategory()}><Plus size={17}/> Add category</button>}/>
          <div className="category-grid">{categories.map((c, i) => <div className="category-card" key={c.id}><div className="category-symbol" style={{background: `${COLORS[i % COLORS.length]}18`, color: COLORS[i % COLORS.length]}}><Tags size={21}/></div><div className="category-info"><strong>{c.name}</strong><small>{expenses.filter(e => e.categoryId === c.id).length} expenses</small></div><div className="row-actions"><button onClick={() => openCategory(c)} title="Edit"><Pencil size={16}/></button><button onClick={() => removeCategory(c.id)} title="Delete"><Trash2 size={16}/></button></div></div>)}
            {categories.length === 0 && <EmptyState title="No categories yet" text="Create your first category to organize expenses."/>}</div>
        </section>}
        {page === 'Budgets' && <section>
          <PageHeading eyebrow="FINANCIAL PLAN" title="Monthly budgets" subtitle="Set a spending limit and keep your month on track." action={<button className="primary-btn" onClick={() => { setBudgetForm({ month: monthNow(), amount: currentBudget?.amount || '' }); setBudgetModal(true) }}><Plus size={17}/> Set budget</button>}/>
          <div className="budget-highlight panel"><div><span className="eyebrow">CURRENT MONTH</span><h2>{money(budget)}</h2><p className="muted">Budget for {new Date().toLocaleString('en', { month: 'long', year: 'numeric' })}</p></div><div className="budget-progress-wrap"><div className="progress-label"><span>{money(spent)} spent</span><strong>{budget ? `${Math.round(progress)}%` : 'No budget'}</strong></div><div className="progress-track"><div className="progress-fill" style={{width: `${progress}%`}}/></div><small className="muted">{money(Math.max(0, budget - spent))} remaining</small></div></div>
          <div className="panel"><div className="panel-heading"><h3>All budgets</h3><span className="muted">{budgets.length} months</span></div><div className="budget-list">{[...budgets].sort((a,b) => b.year-a.year || b.month-a.month).map(b => <div className="budget-row" key={b.id}><div className="month-badge">{String(b.month).padStart(2,'0')}</div><div className="budget-row-name"><strong>{new Date(b.year,b.month-1).toLocaleString('en',{month:'long',year:'numeric'})}</strong><small>Monthly spending limit</small></div><strong>{money(b.amount)}</strong></div>)}{budgets.length === 0 && <EmptyState title="No budgets set" text="Set your first monthly budget to start tracking progress."/>}</div></div>
        </section>}
        {loading && <div className="loading-line">Refreshing data…</div>}
      </div>
      <footer className="footer">Pennywise <span>·</span> Spend mindfully. Save consistently.</footer>
    </main>

    {expenseModal && <Modal title={editingExpense ? 'Edit expense' : 'Add a new expense'} onClose={() => setExpenseModal(false)}><form className="form-grid" onSubmit={saveExpense}><label className="full">Description<input required maxLength="120" placeholder="e.g. Grocery shopping" value={expenseForm.description} onChange={e => setExpenseForm({...expenseForm, description:e.target.value})}/></label><label>Amount (₹)<input required min="0.01" step="0.01" type="number" placeholder="0.00" value={expenseForm.amount} onChange={e => setExpenseForm({...expenseForm, amount:e.target.value})}/></label><label>Date<input required type="date" value={expenseForm.expenseDate} onChange={e => setExpenseForm({...expenseForm, expenseDate:e.target.value})}/></label><label className="full">Category<select required value={expenseForm.categoryId} onChange={e => setExpenseForm({...expenseForm, categoryId:e.target.value})}><option value="">Select category</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>{categories.length === 0 && <p className="form-hint full">Create a category before adding an expense.</p>}<div className="modal-actions full"><button type="button" className="secondary-btn" onClick={() => setExpenseModal(false)}>Cancel</button><button className="primary-btn" disabled={!categories.length}>{editingExpense ? 'Save changes' : 'Add expense'}</button></div></form></Modal>}
    {categoryModal && <Modal title={editingCategory ? 'Edit category' : 'Create category'} onClose={() => setCategoryModal(false)}><form className="form-grid" onSubmit={saveCategory}><label className="full">Category name<input required maxLength="50" placeholder="e.g. Food" value={categoryName} onChange={e => setCategoryName(e.target.value)}/></label><div className="modal-actions full"><button type="button" className="secondary-btn" onClick={() => setCategoryModal(false)}>Cancel</button><button className="primary-btn">{editingCategory ? 'Save changes' : 'Create category'}</button></div></form></Modal>}
    {budgetModal && <Modal title="Set monthly budget" onClose={() => setBudgetModal(false)}><form className="form-grid" onSubmit={saveBudget}><label className="full">Month<input required type="month" value={budgetForm.month} onChange={e => setBudgetForm({...budgetForm, month:e.target.value})}/></label><label className="full">Budget amount (₹)<input required min="0.01" step="0.01" type="number" placeholder="15000" value={budgetForm.amount} onChange={e => setBudgetForm({...budgetForm, amount:e.target.value})}/></label><div className="modal-actions full"><button type="button" className="secondary-btn" onClick={() => setBudgetModal(false)}>Cancel</button><button className="primary-btn">Save budget</button></div></form></Modal>}
    {notice && <div className="toast">{notice}</div>}
  </div>
}


function AuthScreen({ onAuthenticated }) {
  const [mode,setMode]=useState('signup')
  const [form,setForm]=useState({name:'',email:'',password:''})
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [mailInfo,setMailInfo]=useState('')
  async function submit(event){
    event.preventDefault();setError('');setMailInfo('');setBusy(true)
    try{
      const {data}=await api.post(mode==='signup'?'/auth/signup':'/auth/login',form)
      if(mode==='signup') setMailInfo(data.welcomeEmailSent?'Your welcome email has been sent.':'Account created. Email delivery is not configured yet; see README to enable it.')
      onAuthenticated(data)
    }catch(err){setError(err.response?.data?.message||err.response?.data?.error||'Unable to sign in or register. Check the backend and try again.')}
    finally{setBusy(false)}
  }
  return <div className="auth-page">
    <div className="auth-decoration"><div className="auth-orb orb-one"/><div className="auth-orb orb-two"/><div className="auth-brand"><div className="brand-mark"><CircleDollarSign size={22}/></div><span>Pennywise</span></div><div className="auth-promo"><span className="eyebrow">YOUR MONEY, IN FOCUS</span><h1>Make every rupee<br/>work smarter.</h1><p>One clear view of your spending, budgets and financial habits.</p><div className="auth-mini-card"><div className="mini-card-icon"><ChartNoAxesCombined size={18}/></div><div><strong>Your finances, organized.</strong><small>Private workspace for your money</small></div><span className="mini-check">✓</span></div></div><div className="auth-footnote">Spend mindfully. Save consistently.</div></div>
    <div className="auth-form-side"><form className="auth-card" onSubmit={submit}><div className="auth-mobile-brand"><div className="brand-mark"><CircleDollarSign size={21}/></div><strong>Pennywise</strong></div><div className="auth-lock"><LockKeyhole size={20}/></div><span className="eyebrow">{mode==='signup'?'GET STARTED':'WELCOME BACK'}</span><h2>{mode==='signup'?'Create your account':'Sign in to Pennywise'}</h2><p className="auth-subtitle">{mode==='signup'?'Create a private space for your expenses.':'Access your private expense dashboard.'}</p>
    {mode==='signup'&&<label>Full name<input required maxLength="80" placeholder="Your name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>}
    <label>Email address<input required type="email" placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label>
    <label>Password<input required minLength="8" type="password" placeholder="At least 8 characters" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>
    {error&&<div className="auth-error">{error}</div>}
    {mailInfo&&<div className="auth-success">{mailInfo}</div>}
    <button className="primary-btn auth-submit" disabled={busy}>{busy?'Please wait…':mode==='signup'?'Create account':'Sign in'}</button>
    <div className="auth-switch">{mode==='signup'?'Already have an account?':"Don't have an account?"}<button type="button" onClick={()=>{setMode(mode==='signup'?'login':'signup');setError('')}}>{mode==='signup'?'Sign in':'Create account'}</button></div>
    <div className="auth-secure"><LockKeyhole size={13}/> Your account is protected with password hashing.</div>
    </form></div>
  </div>
}

function PageHeading({eyebrow,title,subtitle,action}) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>
}

function Dashboard({summary,spent,budget,progress,monthly,breakdown,expenses,onAdd,onBudget,onExpenses}) {
  const recent = expenses.slice(0,5)
  return <section>
    <PageHeading eyebrow="OVERVIEW" title="Good to see you!" subtitle="Here's what's happening with your money." action={<button className="primary-btn" onClick={onAdd}><Plus size={17}/> Add expense</button>}/>
    <div className="stat-grid">
      <StatCard label="Total expenses" value={money(summary.totalExpenses)} detail="Across all time" icon={<ReceiptText/>} tone="purple" trend="All records"/>
      <StatCard label="Spent this month" value={money(spent)} detail="Current month" icon={<ArrowUpRight/>} tone="orange" trend="Monthly"/>
      <StatCard label="Monthly budget" value={money(budget)} detail={budget ? 'Your spending limit' : 'No budget set yet'} icon={<Wallet/>} tone="green" trend={budget ? 'Active' : 'Set one'}/>
      <StatCard label="Budget remaining" value={money(budget-spent)} detail={budget ? 'Available to spend' : 'Set a budget to track'} icon={<ArrowDownRight/>} tone="blue" trend={budget && spent > budget ? 'Over budget' : 'On track'}/>
    </div>
    <div className="dashboard-grid">
      <div className="panel chart-panel"><div className="panel-heading"><div><h3>Spending overview</h3><p>Monthly expense trend</p></div><span className="legend-dot">Last 6 months</span></div><div className="chart-area">{monthly.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={monthly} margin={{top:10,right:10,left:-18,bottom:0}}><defs><linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7568df" stopOpacity={0.22}/><stop offset="95%" stopColor="#7568df" stopOpacity={0}/></linearGradient></defs><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{fill:'#9296a8',fontSize:12}}/><YAxis axisLine={false} tickLine={false} tick={{fill:'#9296a8',fontSize:11}} tickFormatter={v => v>=1000?`${v/1000}k`:v}/><Tooltip formatter={v=>money(v)} contentStyle={{border:'1px solid #ececf3',borderRadius:12}}/><Area type="monotone" dataKey="amount" stroke="#7568df" strokeWidth={3} fill="url(#spendFill)"/></AreaChart></ResponsiveContainer> : <EmptyState title="No spending data yet" text="Add expenses to see your monthly trend."/>}</div></div>
      <div className="panel budget-panel"><div className="panel-heading"><div><h3>Budget progress</h3><p>This month's spending</p></div><button className="text-btn" onClick={onBudget}>Edit</button></div><div className="donut-wrap"><div className="donut-center"><strong>{budget?`${Math.round(progress)}%`:'—'}</strong><small>used</small></div><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={[{name:'Spent',value:budget?Math.min(spent,budget):0},{name:'Remaining',value:budget?Math.max(budget-spent,0):1}]} dataKey="value" innerRadius={69} outerRadius={86} startAngle={90} endAngle={-270} stroke="none">{[0,1].map((x)=><Cell key={x} fill={x===0?'#7568df':'#eeedf6'}/>)}</Pie></PieChart></ResponsiveContainer></div><div className="budget-numbers"><div><span><i className="dot purple-dot"/>Spent</span><strong>{money(spent)}</strong></div><div><span><i className="dot grey-dot"/>Remaining</span><strong>{money(Math.max(0,budget-spent))}</strong></div></div>{!budget&&<button className="outline-btn full-btn" onClick={onBudget}>Set monthly budget</button>}</div>
    </div>
    <div className="lower-grid">
      <div className="panel"><div className="panel-heading"><div><h3>Recent expenses</h3><p>Your latest transactions</p></div><button className="text-btn" onClick={onExpenses}>View all <ArrowUpRight size={14}/></button></div><ExpenseTable expenses={recent} compact/></div>
      <div className="panel category-spend"><div className="panel-heading"><div><h3>Spending by category</h3><p>This month</p></div></div>{breakdown.length ? <div className="category-bars">{breakdown.map((c,i)=>{const max=Math.max(...breakdown.map(x=>x.value));return <div className="category-bar-row" key={c.name}><div className="bar-meta"><span><i className="dot" style={{background:COLORS[i%COLORS.length]}}/>{c.name}</span><strong>{money(c.value)}</strong></div><div className="bar-track"><div style={{width:`${c.value/max*100}%`,background:COLORS[i%COLORS.length]}}/></div></div>})}</div>:<EmptyState title="No category data" text="Your category breakdown will appear here."/>}</div>
    </div>
  </section>
}

function StatCard({label,value,detail,icon,tone,trend}) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className={`stat-icon ${tone}`}>{icon}</div></div><strong className="stat-value">{value}</strong><div className="stat-bottom"><small>{detail}</small><span>{trend}</span></div></div>
}

function ExpenseTable({expenses,onEdit,onDelete,compact=false}) {
  if (!expenses?.length) return <EmptyState title="Nothing to show yet" text="Add your first expense to get started."/>
  return <div className="table-wrap"><table><thead><tr><th>DESCRIPTION</th><th>CATEGORY</th><th>DATE</th><th>AMOUNT</th>{!compact&&<th>ACTIONS</th>}</tr></thead><tbody>{expenses.map(e=><tr key={e.id}><td><div className="expense-name"><span className="expense-symbol"><ReceiptText size={16}/></span><strong>{e.description}</strong></div></td><td><span className="category-pill">{e.categoryName}</span></td><td className="date-cell">{new Date(`${e.expenseDate}T00:00:00`).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</td><td className="amount-cell">{money(e.amount)}</td>{!compact&&<td><div className="row-actions"><button onClick={()=>onEdit(e)} title="Edit"><Pencil size={16}/></button><button onClick={()=>onDelete(e.id)} title="Delete"><Trash2 size={16}/></button></div></td>}</tr>)}</tbody></table></div>
}

function Modal({title,onClose,children}) {
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><div className="modal"><div className="modal-head"><h3>{title}</h3><button className="icon-btn" onClick={onClose}><X size={19}/></button></div>{children}</div></div>
}

function EmptyState({title,text}) {
  return <div className="empty-state"><div className="empty-icon"><ReceiptText size={21}/></div><strong>{title}</strong><p>{text}</p></div>
}
