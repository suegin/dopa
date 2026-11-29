import json,sys
def f(x):
    for u,s in [(1e20,'垓'),(1e16,'京'),(1e12,'兆'),(1e8,'億'),(1e4,'万')]:
        if abs(x)>=u: return f"{x/u:.2f}{s}"
    return str(round(x,1))
for fn in sys.argv[1:]:
    rows=[json.loads(l) for l in open(fn) if l.startswith('{')]
    order=['none','fever','combo','crit','slot','color','blast'];rows.sort(key=lambda r:order.index(r['a']))
    base=[r for r in rows if r['a']=='none'];b=base[0]['gm'] if base else 1
    print('==',fn)
    for r in rows:
        print(f"{r['a']:6s} gm {f(r['gm']):>9s} (×{r['gm']/b:6.1f}) med {f(r['med']):>9s} p20 {f(r['p20']):>9s} p80 {f(r['p80']):>9s} | L{r['L']:.1f} m{r['m']:.1f} burst{r['bursts']:.0f} jp{r['jps']:.1f} crit{r['crits']:.0f} ck{r['ck']:.0f} bomb{r['stX']:.0f} c100 {r['stC']:.0f} fev{r['fev']:.1f} inf×{r['inf']:.1f} pops{r['pops']:.0f} holds{r['holds']:.1f} {r['err'] or ''}")
    g=[r['gm'] for r in rows if r['a']!='none']
    if g: print('   spread (gm) max/min ×%.2f'%(max(g)/min(g)))
