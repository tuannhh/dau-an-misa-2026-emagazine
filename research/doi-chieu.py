import json,re,html,unicodedata,subprocess,hashlib
from concurrent.futures import ThreadPoolExecutor
K={1:['30.000','Lê Hồng Quang'],2:['Lê Hữu Nguyên','Agentwork','10 hạng mục'],3:['MISA','29/12'],4:['Phạm Đức Ấn','16 ngân hàng','23.860','40.090','18.725'],5:['Trịnh Thị Thủy','Dẫn dắt','Tiến bộ'],6:['1.000 hồ sơ','16/10'],7:['400.000','NIC','45 hạng mục'],8:['681','3.000','34 tỉnh','1.000 tài liệu'],9:['Vũ Chí Hùng','Bùi Thị Trang'],10:['313','M4','150.000','5B'],12:['AIaaS','Lữ Thành Long'],13:['1.000 đại biểu','gấp 3','hoàn toàn khả thi'],14:['B300','DGX'],15:['650','1.200','bài bản và táo bạo'],16:['H200','235','50','200,000'],17:['24/7','toàn quốc'],18:['Đông Thạnh','Cẩm Mỹ','21/01'],19:['40.090','400.000'],20:['100%','3 triệu','Mai Sơn'],21:['1 tỷ','giọng nói','500 triệu'],22:['Phố Hiến','chợ Gạo','an tâm hơn','Nguyễn Thị Huệ'],23:['31/12/2030','Nguyễn Hồng Sâm','Đinh Thị Thúy'],24:['MobiFone','Đinh Thị Thúy','100 ngày'],25:['97','VietinBank','LPBank','16/3'],26:['2 tỷ','25 tỷ','10 tỷ','BankHub']}
ev=json.load(open('codex/a.json',encoding='utf-8'))+json.load(open('codex/b.json',encoding='utf-8'))
urls={f['url'] for e in ev for f in e['facts']}
n=lambda s:re.sub(r'\s+',' ',unicodedata.normalize('NFC',html.unescape(re.sub(r'<(script|style).*?</\1>|<[^>]+>',' ',s,flags=re.S)))).lower()
def tai(u):
    r=subprocess.run(['curl','-sL','--max-time','25','-A','Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0 Safari/537.36','-w','\n%{http_code}',u],capture_output=True).stdout.decode('utf-8','replace')
    b,c=r.rsplit('\n',1); open('nguon/'+hashlib.md5(u.encode()).hexdigest()[:10]+'.txt','w',encoding='utf-8').write(u[:200]+'\n'+n(b)); return u,c,n(b)
T={u:(c,b) for u,c,b in ThreadPoolExecutor(12).map(tai,urls)}
for e in ev:
    us={f['url'] for f in e['facts']}; al=' '.join(T[u][1] for u in us)
    print(e['id'],'http',sorted(T[u][0] for u in us),'| thieu:',[k for k in K.get(e['id'],[]) if n(k) not in al],'| trich:',[(n(t['cau'])[:60] in al) for t in e['trich_dan']])
