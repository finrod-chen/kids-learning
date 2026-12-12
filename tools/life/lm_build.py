# 產生 src/lifemath-lib.js（生活芽「每天的生活數學」）：
# 抓 lm-client.js 裡所有含中文的雙引號字串，依數字切段後逐段標注音，連同 lm.css、lm-client.js 一起寫進 src/lifemath-lib.js。
# 用法：cd tools/life && python3 lm_build.py（要先 pip install pypinyin）。加新的中文字串後要重新執行。
import json,re,os
from pypinyin import pinyin,Style
BP=re.compile(r'^[ㄅ-ㄩ˙ˊˇˋ]+$')
def zy(text):
    toks=[x[0] for x in pinyin(text,style=Style.BOPOMOFO)]
    z=[]
    for k in toks:
        if BP.match(k): z.append(k)
        else: z.extend([""]*len(k))
    assert len(z)==len(text),(text,len(z),len(text))
    for i,ch in enumerate(text):
        if ch=="不" and z[i]=="ㄅㄨˊ": z[i]="ㄅㄨˋ"
        if ch=="一" and z[i] in ("ㄧˊ","ㄧˋ"): z[i]="ㄧ"
        if ch=="得": z[i]="ㄉㄜ˙"
        if ch=="著": z[i]="ㄓㄜ˙"
        if ch=="還" and text[i+1:i+2] in ("沒","要"): z[i]="ㄏㄞˊ"
        if ch=="長" and text[i+1:i+2]=="針": z[i]="ㄔㄤˊ"
        if ch=="數" and text[i+1:i+2]=="一" : z[i]="ㄕㄨˇ"
        if ch=="數" and text[i-1:i]=="一" and text[i-2:i-1]=="數": z[i]="ㄕㄨˇ"
        if ch=="數" and text[i+1:i+2]=="鈔": z[i]="ㄕㄨˇ"
        if ch=="數" and text[i+1:i+2]=="硬": z[i]="ㄕㄨˇ"
        if ch=="了" and text[i+1:i+2] in ("，","！","。",""): z[i]="ㄌㄜ˙"
    return "|".join(z)
HERE=os.path.dirname(os.path.abspath(__file__))
src=open(os.path.join(HERE,"lm-client.js"),encoding="utf-8").read()
css=open(os.path.join(HERE,"lm.css"),encoding="utf-8").read()
NUM=re.compile(r'([0-9 :+=.,−×]+)')
runs=set()
for lit in re.findall(r'"((?:[^"\\\n]|\\.)*)"',src):
    if not re.search(r'[一-鿿]',lit): continue
    for part in NUM.split(lit):
        if part and not NUM.fullmatch(part): runs.add(part)
d={r:zy(r) for r in sorted(runs)}
lmz="const LMZ = "+json.dumps(d,ensure_ascii=False)+";\n"
out="// 生活芽的「每天的生活數學」：看時鐘、認錢幣、買東西、看月曆，一年級和三年級分開出題。\n// 由 tools/life/lm_build.py 從 tools/life/lm-client.js 與 lm.css 產生（含注音表 LMZ），不要手改。\n"
out+="export const LM_CSS = "+json.dumps(css,ensure_ascii=False)+";\n"
out+="export const LM_JS = "+json.dumps(lmz+src,ensure_ascii=False)+";\n"
open(os.path.join(HERE,"..","..","src","lifemath-lib.js"),"w",encoding="utf-8").write(out)
print(len(d),"phrases,",len(out),"bytes")
