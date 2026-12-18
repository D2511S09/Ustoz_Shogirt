import { useEffect, useMemo, useState } from 'react'
import './App.css'

const categories = [
  { name: 'Dasturlash', icon: '⌘', color: 'red' },
  { name: 'Dizayn', icon: '✳', color: 'purple' },
  { name: 'Fan va texnologiya', icon: '⚗', color: 'blue' },
  { name: 'Tillar', icon: '文', color: 'orange' },
  { name: 'Musiqa', icon: '♫', color: 'pink' },
  { name: 'Biznes', icon: '◈', color: 'green' },
]

const initialTeachers = [
  { id: 't1', name: 'Alex Morgan', subject: 'Full-stack dasturchi', initials: 'AM', color: 'avatar-red', rating: '4.9', students: '1.2 ming', verified: true, about: 'Zamonaviy veb dasturlash bo‘yicha tajribali mutaxassis.' },
  { id: 't2', name: 'Sarah Wilson', subject: 'UI/UX dizayner', initials: 'SW', color: 'avatar-purple', rating: '4.8', students: '850', verified: true, about: 'Foydalanuvchi tajribasi va interfeys dizaynini o‘rgatadi.' },
  { id: 't3', name: 'Daniel Carter', subject: 'Ingliz tili ustozi', initials: 'DC', color: 'avatar-blue', rating: '5.0', students: '2.1 ming', verified: true, about: 'Ingliz tilida erkin muloqot qilishga yordam beradi.' },
]

const initialGroups = [
  { id: 'g1', name: 'Zamonaviy veb dasturlash', category: 'Dasturlash', description: 'HTML, CSS, JavaScript va React dasturlashni noldan o‘rganing.', price: 'Bepul', members: 248, level: 'Boshlang‘ich', icon: '</>', color: 'group-red', owner: 'Alex Morgan' },
  { id: 'g2', name: 'Ijodiy UI/UX hamjamiyati', category: 'Dizayn', description: 'Dizayn, Figma va haqiqiy loyihalar ustida ishlash.', price: 'Oyiga $12', members: 126, level: 'Barcha darajalar', icon: '✳', color: 'group-purple', owner: 'Sarah Wilson' },
  { id: 'g3', name: 'Ingliz tili suhbat klubi', category: 'Tillar', description: 'Ingliz tilida suhbatlashish va nutqingizni rivojlantirish.', price: 'Bepul', members: 532, level: 'O‘rta', icon: '文', color: 'group-blue', owner: 'Daniel Carter' },
]

const menu = [
  { name: 'Home', label: 'Bosh sahifa', icon: '⌂' },
  { name: 'Explore', label: 'Kashf etish', icon: '◉' },
  { name: 'Teachers', label: 'Ustozlar', icon: '♙' },
  { name: 'Groups', label: 'Guruhlar', icon: '♧' },
  { name: 'Videos', label: 'Videolar', icon: '▷' },
  { name: 'Community', label: 'Hamjamiyat', icon: '◎' },
]

const readStore = (key, fallback) => {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

const writeStore = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage may be unavailable */ }
}

function getInitials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0] || '').join('').toUpperCase() || 'U'
}

function youtubeEmbed(url = '') {
  try {
    const parsed = new URL(url)
    if (parsed.hostname.includes('youtu.be')) return `https://www.youtube-nocookie.com/embed/${parsed.pathname.slice(1)}`
    if (parsed.hostname.includes('youtube.com')) {
      const id = parsed.searchParams.get('v') || parsed.pathname.split('/').filter(Boolean).pop()
      if (id && !['watch', 'shorts', 'embed'].includes(id)) return `https://www.youtube-nocookie.com/embed/${id}`
      if (parsed.pathname.includes('/shorts/')) return `https://www.youtube-nocookie.com/embed/${parsed.pathname.split('/shorts/')[1]}`
    }
    if (parsed.hostname.includes('vimeo.com')) return `https://player.vimeo.com/video${parsed.pathname}`
  } catch { return '' }
  return ''
}

function App() {
  const [activePage, setActivePage] = useState('Home')
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('Barchasi')
  const [saved, setSaved] = useState(() => readStore('us-saved', []))
  const [joined, setJoined] = useState(() => readStore('us-joined', []))
  const [groups, setGroups] = useState(() => readStore('us-groups', initialGroups))
  const [posts, setPosts] = useState(() => readStore('us-posts', []))
  const [videos, setVideos] = useState(() => readStore('us-videos', []))
  const [profile, setProfile] = useState(() => readStore('us-profile', { name: 'Foydalanuvchi', role: 'O‘quvchi', bio: '', interest: 'Dasturlash' }))
  const [teachers] = useState(initialTeachers)
  const [notice, setNotice] = useState('')
  const [theme, setTheme] = useState(() => localStorage.getItem('ustoz-theme') || 'dark')
  const [modal, setModal] = useState('')
  const [selectedTeacher, setSelectedTeacher] = useState(null)
  const [postText, setPostText] = useState('')
  const [videoForm, setVideoForm] = useState({ title: '', url: '', description: '' })
  const [groupForm, setGroupForm] = useState({ name: '', category: 'Dasturlash', description: '', price: 'Bepul', level: 'Boshlang‘ich' })
  const [profileForm, setProfileForm] = useState(profile)

  useEffect(() => writeStore('us-saved', saved), [saved])
  useEffect(() => writeStore('us-joined', joined), [joined])
  useEffect(() => writeStore('us-groups', groups), [groups])
  useEffect(() => writeStore('us-posts', posts), [posts])
  useEffect(() => writeStore('us-videos', videos), [videos])
  useEffect(() => writeStore('us-profile', profile), [profile])
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])

  const showNotice = message => {
    setNotice(message)
    window.clearTimeout(showNotice.timer)
    showNotice.timer = window.setTimeout(() => setNotice(''), 2800)
  }

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try { localStorage.setItem('ustoz-theme', next) } catch { /* ignore */ }
  }

  const filteredGroups = useMemo(() => groups.filter(group => {
    const text = `${group.name} ${group.description} ${group.category} ${group.owner || ''}`.toLowerCase()
    return text.includes(search.toLowerCase()) && (activeCategory === 'Barchasi' || group.category === activeCategory)
  }), [groups, search, activeCategory])

  const filteredTeachers = useMemo(() => teachers.filter(teacher =>
    `${teacher.name} ${teacher.subject} ${teacher.about}`.toLowerCase().includes(search.toLowerCase())
  ), [teachers, search])

  const filteredVideos = useMemo(() => videos.filter(video =>
    `${video.title} ${video.description}`.toLowerCase().includes(search.toLowerCase())
  ), [videos, search])

  const toggleSave = (id) => setSaved(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id])

  const toggleJoin = id => {
    if (joined.includes(id)) {
      setJoined(old => old.filter(x => x !== id))
      showNotice('Guruhdan chiqdingiz.')
    } else {
      setJoined(old => [...old, id])
      showNotice('Guruhga qo‘shildingiz!')
    }
  }

  const openPage = page => {
    setActivePage(page)
    setSearch('')
    if (page !== 'Groups' && page !== 'Explore') setActiveCategory('Barchasi')
  }

  const createGroup = event => {
    event.preventDefault()
    if (!groupForm.name.trim() || !groupForm.description.trim()) return
    const group = {
      ...groupForm, id: `g-${Date.now()}`, members: 1, owner: profile.name,
      icon: categories.find(item => item.name === groupForm.category)?.icon || '✦',
      color: ['group-red', 'group-purple', 'group-blue'][groups.length % 3],
    }
    setGroups(old => [group, ...old])
    setGroupForm({ name: '', category: 'Dasturlash', description: '', price: 'Bepul', level: 'Boshlang‘ich' })
    setModal('')
    setActivePage('Groups')
    showNotice('Yangi guruh yaratildi!')
  }

  const createPost = event => {
    event.preventDefault()
    if (!postText.trim()) return
    setPosts(old => [{ id: `p-${Date.now()}`, text: postText.trim(), author: profile.name, date: new Date().toLocaleString('uz-UZ'), likes: 0, liked: false }, ...old])
    setPostText('')
    setModal('')
    showNotice('Postingiz joylandi!')
  }

  const createVideo = event => {
    event.preventDefault()
    const embed = youtubeEmbed(videoForm.url.trim())
    if (!videoForm.title.trim() || !embed) {
      showNotice('Iltimos, to‘g‘ri YouTube yoki Vimeo havolasini kiriting.')
      return
    }
    setVideos(old => [{ ...videoForm, id: `v-${Date.now()}`, embed, author: profile.name }, ...old])
    setVideoForm({ title: '', url: '', description: '' })
    setModal('')
    setActivePage('Videos')
    showNotice('Video qo‘shildi!')
  }

  const saveProfile = event => {
    event.preventDefault()
    if (!profileForm.name.trim()) return showNotice('Ism maydonini to‘ldiring.')
    setProfile(profileForm)
    setModal('')
    showNotice('Profil saqlandi!')
  }

  const likePost = id => setPosts(old => old.map(post => post.id === id
    ? { ...post, liked: !post.liked, likes: Math.max(0, post.likes + (post.liked ? -1 : 1)) }
    : post))

  const pageLabel = menu.find(item => item.name === activePage)?.label || (activePage === 'Profile' ? 'Mening profilim' : activePage)

  const GroupCard = ({ group }) => (
    <article className="group-card" key={group.id}>
      <div className={`group-cover ${group.color || 'group-red'}`}>
        <span>{group.icon || '✦'}</span>
        <button className={`save-button ${saved.includes(group.id) ? 'is-saved' : ''}`} onClick={() => toggleSave(group.id)} aria-label="Saqlash">{saved.includes(group.id) ? '♥' : '♡'}</button>
        <span className="group-category">{group.category}</span>
      </div>
      <div className="group-body">
        <div className="group-meta"><span>♙ {group.owner || 'Ustoz'}</span><span>{group.level}</span></div>
        <h3>{group.name}</h3>
        <p>{group.description}</p>
        <div className="group-footer">
          <div><strong className={group.price === 'Bepul' ? 'free-price' : ''}>{group.price}</strong><div className="group-meta">♧ {group.members} a’zo</div></div>
          <button className="join-button" onClick={() => toggleJoin(group.id)}>{joined.includes(group.id) ? 'Chiqish' : 'Qo‘shilish'}</button>
        </div>
      </div>
    </article>
  )

  const TeacherCard = ({ teacher }) => (
    <article className="teacher-card" key={teacher.id}>
      <div className="teacher-top">
        <div className={`avatar teacher-avatar ${teacher.color}`}>{teacher.initials}</div>
        <button className={`save-button ${saved.includes(teacher.id) ? 'is-saved' : ''}`} onClick={() => toggleSave(teacher.id)} aria-label="Ustozni saqlash">{saved.includes(teacher.id) ? '♥' : '♡'}</button>
      </div>
      <h3>{teacher.name} {teacher.verified && <span className="verified">✓</span>}</h3>
      <p>{teacher.subject}</p>
      <div className="teacher-stats"><span>★ {teacher.rating}</span><span>{teacher.students} o‘quvchi</span></div>
      <button className="outline-button" onClick={() => { setSelectedTeacher(teacher); setModal('teacher') }}>Profilni ko‘rish</button>
    </article>
  )

  const renderHome = () => (
    <>
      <section className="welcome-section">
        <div className="welcome-copy">
          <div className="eyebrow"><span className="live-dot" /> BILIM OLISHNING YANGI MANZILI</div>
          <h1>O‘rganing. Ulashing. <span style={{ color: 'var(--accent)' }}>Rivojlaning.</span></h1>
          <p>O‘zingizga mos ustozlarni toping, bilim almashing va maqsadlaringiz sari birgalikda harakat qiling.</p>
          <div className="welcome-buttons">
            <button className="primary-button" onClick={() => openPage('Explore')}>O‘rganishni boshlash <span>→</span></button>
            <button className="secondary-button" onClick={() => setModal('group')}>Guruh yaratish</button>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="hero-center">U<span>S</span></div><div className="float-card float-one">✦ <span>Bilim</span></div><div className="float-card float-two">⌘ <span>Mahorat</span></div><div className="float-card float-three">文 <span>Hamkorlik</span></div></div>
      </section>

      <section className="search-section">
        <div className="search-box"><span className="search-icon">⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Ustoz, guruh yoki mavzuni qidiring..." /><span className="search-shortcut">QIDIRISH</span></div>
      </section>

      <section className="section-block">
        <div className="section-heading"><div><div className="eyebrow">YO‘NALISHNI TANLANG</div><h2>Qiziqishlaringiz bo‘yicha</h2></div><button className="text-link" onClick={() => openPage('Explore')}>Barchasi →</button></div>
        <div className="category-grid">{categories.map(category => <button key={category.name} className={`category-card ${category.color} ${activeCategory === category.name ? 'category-selected' : ''}`} onClick={() => { setActiveCategory(category.name); openPage('Explore') }}><span className="category-icon">{category.icon}</span><strong>{category.name}</strong><span className="category-arrow">↗</span></button>)}</div>
      </section>

      <section className="section-block">
        <div className="section-heading"><div><div className="eyebrow">TAJRIBALI MUTAXASSISLAR</div><h2>Ommabop ustozlar</h2></div><button className="text-link" onClick={() => openPage('Teachers')}>Barchasini ko‘rish →</button></div>
        <div className="teacher-grid">{teachers.slice(0, 3).map(teacher => <TeacherCard key={teacher.id} teacher={teacher} />)}</div>
      </section>

      <section className="section-block">
        <div className="section-heading"><div><div className="eyebrow">BILIMNI BIRGA O‘RGANING</div><h2>Tavsiya etilgan guruhlar</h2></div><button className="text-link" onClick={() => openPage('Groups')}>Barcha guruhlar →</button></div>
        <div className="group-grid">{groups.slice(0, 3).map(group => <GroupCard key={group.id} group={group} />)}</div>
      </section>
    </>
  )

  const renderExplore = () => (
    <>
      <h1 className="page-title">Kashf etish</h1><p className="page-description">Yangi bilimlar, ustozlar va hamjamiyatlarni toping.</p>
      <div className="filter-row"><button className={`filter-chip ${activeCategory === 'Barchasi' ? 'selected' : ''}`} onClick={() => setActiveCategory('Barchasi')}>Barchasi</button>{categories.map(c => <button key={c.name} className={`filter-chip ${activeCategory === c.name ? 'selected' : ''}`} onClick={() => setActiveCategory(c.name)}>{c.name}</button>)}</div>
      <div className="section-heading"><h2>Guruhlar</h2><button className="primary-button compact-button" onClick={() => setModal('group')}>+ Guruh yaratish</button></div>
      <div className="group-grid">{filteredGroups.length ? filteredGroups.map(group => <GroupCard key={group.id} group={group} />) : <div className="empty-panel"><h3>Hech narsa topilmadi</h3><p>Boshqa so‘z yoki kategoriyani sinab ko‘ring.</p></div>}</div>
    </>
  )

  const renderGroups = () => (
    <>
      <div className="section-heading"><div><h1 className="page-title">O‘quv guruhlari</h1><p className="page-description">O‘zingizga mos guruhga qo‘shiling yoki yangi guruh oching.</p></div><button className="primary-button compact-button" onClick={() => setModal('group')}>+ Guruh yaratish</button></div>
      <div className="filter-row"><button className={`filter-chip ${activeCategory === 'Barchasi' ? 'selected' : ''}`} onClick={() => setActiveCategory('Barchasi')}>Barchasi</button>{categories.map(c => <button key={c.name} className={`filter-chip ${activeCategory === c.name ? 'selected' : ''}`} onClick={() => setActiveCategory(c.name)}>{c.name}</button>)}</div>
      <div className="group-grid">{filteredGroups.length ? filteredGroups.map(group => <GroupCard key={group.id} group={group} />) : <div className="empty-panel"><h3>Guruh topilmadi</h3><p>Qidiruv yoki kategoriya filtrini o‘zgartiring.</p></div>}</div>
    </>
  )

  const renderTeachers = () => (
    <><h1 className="page-title">Ustozlar</h1><p className="page-description">Tajribali ustozlarni toping va ular bilan tanishing.</p><div className="teacher-grid">{filteredTeachers.length ? filteredTeachers.map(teacher => <TeacherCard key={teacher.id} teacher={teacher} />) : <div className="empty-panel">Ustoz topilmadi.</div>}</div></>
  )

  const renderVideos = () => (
    <><div className="section-heading"><div><h1 className="page-title">Ta’lim videolari</h1><p className="page-description">Foydali videolarni tomosha qiling yoki o‘zingiz ulashing.</p></div><button className="primary-button compact-button" onClick={() => setModal('video')}>+ Video qo‘shish</button></div>
    <div className="video-grid">{filteredVideos.length ? filteredVideos.map(video => <article className="video-card" key={video.id}><iframe className="video-frame" src={video.embed || youtubeEmbed(video.url)} title={video.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen loading="lazy" /><h3>{video.title}</h3><p>{video.description || 'Tavsif kiritilmagan'} · {video.author}</p></article>) : <div className="empty-panel"><h3>Hozircha videolar yo‘q</h3><p>Birinchi videoni YouTube yoki Vimeo havolasi orqali qo‘shing.</p><button className="primary-button" onClick={() => setModal('video')}>Video qo‘shish</button></div>}</div></>
  )

  const renderCommunity = () => (
    <><h1 className="page-title">Hamjamiyat</h1><p className="page-description">Fikrlaringiz, savollaringiz va yutuqlaringizni boshqalar bilan ulashing.</p>
      <div className="post-composer"><div className="avatar avatar-blue">{getInitials(profile.name)}</div><button className="composer-trigger" onClick={() => setModal('post')}>Nimalar haqida o‘ylayapsiz?</button><button className="primary-button compact-button" onClick={() => setModal('post')}>Yozish</button></div>
      <div className="posts-list">{posts.length ? posts.map(post => <article className="post-card" key={post.id}><div className="post-author"><div className="avatar avatar-purple">{getInitials(post.author)}</div><div><strong>{post.author}</strong><span>{post.date}</span></div></div><p>{post.text}</p><div className="post-actions"><button onClick={() => likePost(post.id)}>{post.liked ? '♥' : '♡'} {post.likes} Yoqdi</button></div></article>) : <div className="empty-panel"><h3>Hamjamiyat endi boshlanmoqda</h3><p>Birinchi bo‘lib post yozing va suhbatni boshlang.</p><button className="primary-button" onClick={() => setModal('post')}>Post yozish</button></div>}</div>
    </>
  )

  const renderProfile = () => (
    <><h1 className="page-title">Mening profilim</h1><p className="page-description">Shaxsiy ma’lumotlaringiz va faoliyatingiz.</p>
      <section className="profile-panel"><div className="avatar avatar-blue profile-large">{getInitials(profile.name)}</div><div><h2>{profile.name}</h2><p>{profile.role}</p><p>{profile.bio || 'Hozircha tarjimai hol kiritilmagan.'}</p><span className="profile-interest">Qiziqish: {profile.interest}</span><div className="inline-actions" style={{ marginTop: 15 }}><button className="primary-button compact-button" onClick={() => { setProfileForm(profile); setModal('profile') }}>Profilni tahrirlash</button></div></div></section>
      <div className="stats-grid"><div className="stat-card"><strong>{joined.length}</strong><span>Qo‘shilgan guruhlar</span></div><div className="stat-card"><strong>{saved.length}</strong><span>Saqlanganlar</span></div><div className="stat-card"><strong>{posts.filter(p => p.author === profile.name).length}</strong><span>Joylangan postlar</span></div></div>
      <section className="section-block"><h2>Saqlanganlar</h2><div className="group-grid">{groups.filter(g => saved.includes(g.id)).map(group => <GroupCard key={group.id} group={group} />)}{!groups.some(g => saved.includes(g.id)) && <p className="empty-state">Hozircha saqlangan guruh yo‘q.</p>}</div></section>
    </>
  )

  const pageContent = {
    Home: renderHome, Explore: renderExplore, Teachers: renderTeachers,
    Groups: renderGroups, Videos: renderVideos, Community: renderCommunity, Profile: renderProfile,
  }

  return (
    <div className={`app-shell ${theme === 'light' ? 'theme-light' : ''}`}>
      <aside className="sidebar">
        <div className="brand"><span className="brand-symbol">U</span><span>Ustoz<span className="brand-dot">.</span>shogird</span></div>
        <div className="sidebar-label">ASOSIY MENYU</div>
        <nav className="side-nav">{menu.map(item => <button key={item.name} className={`nav-item ${activePage === item.name ? 'active' : ''}`} onClick={() => openPage(item.name)}><span className="nav-icon">{item.icon}</span>{item.label}</button>)}</nav>
        <div className="sidebar-label personal-label">SHAXSIY</div>
        <nav className="side-nav"><button className={`nav-item ${activePage === 'Profile' ? 'active' : ''}`} onClick={() => openPage('Profile')}><span className="nav-icon">♙</span>Mening profilim</button><button className="nav-item" onClick={() => { openPage('Profile'); showNotice('Saqlanganlaringiz profil sahifasida.') }}><span className="nav-icon">♡</span>Saqlanganlar <span className="nav-count">{saved.length}</span></button></nav>
        <div className="sidebar-bottom"><div className="upgrade-card"><span className="upgrade-icon">✦</span><strong>Bilimingizni ulashing</strong><p>O‘z guruhingizni yarating va boshqalarga yordam bering.</p><button onClick={() => setModal('group')}>Guruh yaratish →</button></div><div className="user-mini"><div className="avatar avatar-blue">{getInitials(profile.name)}</div><div className="user-info"><strong>{profile.name}</strong><span>{profile.role}</span></div><button className="more-icon" onClick={() => openPage('Profile')} aria-label="Profil">•••</button></div></div>
      </aside>

      <main className="main-area">
        <header className="topbar"><div className="breadcrumb">Ustoz shogird <span>/</span> {pageLabel}</div><div className="top-actions"><button className="icon-button" onClick={toggleTheme} title="Mavzuni almashtirish">{theme === 'dark' ? '☼' : '☾'}</button><button className="profile-button" onClick={() => openPage('Profile')}><span className="avatar avatar-blue">{getInitials(profile.name)}</span><span>{profile.name}</span></button></div></header>
        <div className="content">
          {activePage !== 'Home' && <div className="search-section"><div className="search-box"><span className="search-icon">⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Qidirish..." /><span className="search-shortcut">QIDIRISH</span></div></div>}
          {(pageContent[activePage] || renderHome)()}
          <footer className="footer"><span>© {new Date().getFullYear()} Ustoz shogird</span><span>Bilim ulashgan sari ko‘payadi.</span></footer>
        </div>
      </main>

      <nav className="mobile-nav">{menu.slice(0, 5).map(item => <button key={item.name} className={activePage === item.name ? 'mobile-active' : ''} onClick={() => openPage(item.name)}><span>{item.icon}</span>{item.label}</button>)}</nav>

      {modal && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal('') }}>
        <section className="app-modal" role="dialog" aria-modal="true">
          <button className="modal-close" onClick={() => setModal('')} aria-label="Yopish">×</button>
          {modal === 'group' && <><h2>Yangi guruh yaratish</h2><p className="modal-subtitle">O‘rgatmoqchi bo‘lgan yo‘nalishingiz haqida ma’lumot kiriting.</p><form onSubmit={createGroup}>
            <label>Guruh nomi<input required maxLength="70" value={groupForm.name} onChange={e => setGroupForm({ ...groupForm, name: e.target.value })} placeholder="Masalan, Python dasturlash" /></label>
            <label>Kategoriya<select value={groupForm.category} onChange={e => setGroupForm({ ...groupForm, category: e.target.value })}>{categories.map(c => <option key={c.name}>{c.name}</option>)}</select></label>
            <label>Tavsif<textarea required className="form-field" value={groupForm.description} onChange={e => setGroupForm({ ...groupForm, description: e.target.value })} placeholder="Guruh haqida qisqacha..." /></label>
            <label>Narx<select value={groupForm.price} onChange={e => setGroupForm({ ...groupForm, price: e.target.value })}><option>Bepul</option><option>Oyiga $5</option><option>Oyiga $10</option><option>Oyiga $12</option><option>Kelishiladi</option></select></label>
            <label>Daraja<select value={groupForm.level} onChange={e => setGroupForm({ ...groupForm, level: e.target.value })}><option>Boshlang‘ich</option><option>O‘rta</option><option>Yuqori</option><option>Barcha darajalar</option></select></label>
            <button className="primary-button modal-submit" type="submit">Guruhni yaratish</button>
          </form></>}
          {modal === 'post' && <><h2>Yangi post</h2><p className="modal-subtitle">Hamjamiyat bilan fikringizni ulashing.</p><form onSubmit={createPost}><label>Post matni<textarea autoFocus required className="form-field" maxLength="2000" value={postText} onChange={e => setPostText(e.target.value)} placeholder="Fikringizni yozing..." /></label><button className="primary-button modal-submit" type="submit">Joylash</button></form></>}
          {modal === 'video' && <><h2>Video qo‘shish</h2><p className="modal-subtitle">YouTube yoki Vimeo havolasini kiriting.</p><form onSubmit={createVideo}><label>Video nomi<input required value={videoForm.title} onChange={e => setVideoForm({ ...videoForm, title: e.target.value })} placeholder="Video sarlavhasi" /></label><label>Video havolasi<input required type="url" value={videoForm.url} onChange={e => setVideoForm({ ...videoForm, url: e.target.value })} placeholder="https://www.youtube.com/watch?v=..." /></label><label>Tavsif<textarea className="form-field" value={videoForm.description} onChange={e => setVideoForm({ ...videoForm, description: e.target.value })} placeholder="Video haqida..." /></label><button className="primary-button modal-submit" type="submit">Videoni qo‘shish</button></form></>}
          {modal === 'profile' && <><h2>Profilni tahrirlash</h2><form onSubmit={saveProfile}><label>Ismingiz<input required maxLength="60" value={profileForm.name} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} /></label><label>Roli<select value={profileForm.role} onChange={e => setProfileForm({ ...profileForm, role: e.target.value })}><option>O‘quvchi</option><option>Ustoz</option></select></label><label>Men haqimda<textarea className="form-field" maxLength="500" value={profileForm.bio} onChange={e => setProfileForm({ ...profileForm, bio: e.target.value })} placeholder="O‘zingiz haqingizda..." /></label><label>Qiziqish<select value={profileForm.interest} onChange={e => setProfileForm({ ...profileForm, interest: e.target.value })}>{categories.map(c => <option key={c.name}>{c.name}</option>)}</select></label><button className="primary-button modal-submit" type="submit">Saqlash</button></form></>}
          {modal === 'teacher' && selectedTeacher && <><h2>Ustoz profili</h2><div className="teacher-detail"><div className={`avatar ${selectedTeacher.color}`}>{selectedTeacher.initials}</div><div><h3>{selectedTeacher.name} {selectedTeacher.verified && <span className="verified">✓</span>}</h3><p>{selectedTeacher.subject}</p><p>{selectedTeacher.about}</p><div className="teacher-stats"><span>★ {selectedTeacher.rating}</span><span>{selectedTeacher.students} o‘quvchi</span></div></div></div><button className="primary-button modal-submit" onClick={() => { setModal(''); showNotice('Ustoz bilan bog‘lanish funksiyasi keyingi bosqichda ulanadi.') }}>Bog‘lanish</button></>}
        </section>
      </div>}
      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  )
}

export default App;
