import json,sys
for fn in sys.argv[1:]:
    print('==',fn)
    R=json.load(open(fn))
    for r in R:
        g=r['gr']
        print('d%2d rk%2d ★%d med %.2g p80 %.2g sP %6.0f cryT %6d inc %.2g |'%(r['day'],r['rank'],r['dmax'],r['med'],r['p80'],r['scoreP'],r['cryT'],r['inc']),' '.join(f'{k}:{v}' for k,v in sorted(g.items(),key=lambda kv:(kv[0][0],['C','B','A','S','SS','SSS'].index(kv[0][2:])))))
