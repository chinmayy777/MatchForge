const roles=[
 {title:'Frontend Engineer',company:'Linear Labs',location:'Remote · India',skills:['React','TypeScript','Next.js'],score:96},
 {title:'Backend Developer',company:'Vertex AI',location:'Bengaluru, India',skills:['Node.js','PostgreSQL','Docker'],score:92},
 {title:'Machine Learning Intern',company:'Northstar',location:'Remote',skills:['Python','NLP','Vector Search'],score:89}
];
export default function Home(){return <main className="min-h-screen px-6 py-8 md:px-12">
 <nav className="mx-auto flex max-w-7xl items-center justify-between border-b border-white/10 pb-6">
  <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500 text-xl font-black">M</div><b className="text-xl">matchforge<span className="text-violet-400">.</span></b></div>
  <div className="hidden gap-8 text-sm text-slate-400 md:flex"><a href="#discover">Discover jobs</a><a href="#how">How it works</a></div>
  <button className="rounded-xl border border-white/15 px-4 py-2 text-sm">Sign in</button>
 </nav>
 <section className="mx-auto grid max-w-7xl gap-12 py-20 md:grid-cols-2">
  <div className="flex flex-col justify-center"><span className="mb-6 w-fit rounded-full border border-violet-400/30 bg-violet-400/10 px-3 py-2 text-xs text-violet-200">INTELLIGENT TALENT MATCHING</span>
   <h1 className="text-5xl font-semibold leading-tight tracking-tight md:text-7xl">The right fit is <span className="bg-gradient-to-r from-violet-300 to-cyan-300 bg-clip-text text-transparent">closer</span> than you think.</h1>
   <p className="mt-6 max-w-xl text-lg leading-8 text-slate-400">Connect ambitious people with opportunities that actually fit. Less searching. More meaningful matches.</p>
   <a href="#discover" className="mt-9 w-fit rounded-xl bg-violet-500 px-6 py-3 font-medium hover:bg-violet-400">Explore opportunities ↗</a>
  </div>
  <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-violet-950/40">
   <p className="text-sm text-slate-400">MATCH PREVIEW</p><h2 className="mt-1 text-xl font-semibold">Recommended opportunities</h2>
   <div className="mt-6 space-y-4">{roles.map(r=><article key={r.title} className="rounded-2xl border border-white/10 bg-white/[.03] p-4">
    <div className="flex justify-between gap-3"><div><h3 className="font-semibold">{r.title}</h3><p className="mt-1 text-sm text-slate-400">{r.company} · {r.location}</p></div><b className="text-xl text-emerald-300">{r.score}%</b></div>
    <div className="mt-4 flex flex-wrap gap-2">{r.skills.map(s=><span key={s} className="rounded-md bg-white/5 px-2 py-1 text-xs text-slate-300">{s}</span>)}</div>
    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400" style={{width:r.score+'%'}}/></div>
   </article>)}</div><p className="mt-5 text-center text-xs text-slate-500">Illustrative preview data · live matching requires a connected profile</p>
  </div>
 </section>
 <section id="discover" className="mx-auto max-w-7xl border-t border-white/10 py-16"><h2 className="text-3xl font-semibold">Built around better matches.</h2><p className="mt-3 max-w-2xl leading-7 text-slate-400">Structured requirements, keyword relevance and semantic understanding help surface opportunities traditional filters miss.</p></section>
 <section id="how" className="mx-auto max-w-7xl py-12"><h2 className="text-3xl font-semibold">Matching beyond keywords.</h2><div className="mt-8 grid gap-4 md:grid-cols-3">{[['01','Structure','Filter by role, experience, location and skills.'],['02','Understand','Semantic retrieval captures meaning, not just exact phrases.'],['03','Rank','A hybrid score combines multiple relevance signals.']].map(x=><div key={x[0]} className="rounded-2xl border border-white/10 p-6"><span className="text-violet-300">{x[0]}</span><h3 className="mt-4 text-xl font-semibold">{x[1]}</h3><p className="mt-2 text-sm leading-6 text-slate-400">{x[2]}</p></div>)}</div></section>
 <footer className="mx-auto mt-16 max-w-7xl border-t border-white/10 py-8 text-sm text-slate-500">© 2026 MatchForge · Built to make better connections.</footer>
 </main>}
