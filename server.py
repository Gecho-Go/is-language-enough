"""Experimental DeepSeek gateway. Python 3.10+, standard library."""
import os, json, time, secrets, threading, urllib.request, urllib.error
from pathlib import Path
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from prompts import GAME, QUIZ, REFLECT
ROOT=Path(__file__).resolve().parent
HOST=os.getenv("HOST","127.0.0.1")
PORT=int(os.getenv("PORT","8000"))
KEY=os.getenv("DEEPSEEK_API_KEY","")
MODEL=os.getenv("DEEPSEEK_MODEL","deepseek-chat")
ORIGIN=os.getenv("ALLOWED_ORIGIN","")
TOKEN=os.getenv("LAB_ACCESS_TOKEN","")
if HOST not in ("127.0.0.1","localhost") and (not TOKEN or not ORIGIN):
    raise SystemExit("Remote service requires access token and allowed origin.")
LOCK=threading.Lock()
hits=[]
active=0
def call_api(mode,data):
    prompts={"game":GAME,"quiz":QUIZ,"reflect":REFLECT}
    if mode not in prompts or not isinstance(data,dict): raise ValueError()
    if mode=="game":
        terms,ops=data.get("terms"),data.get("ops")
        if not isinstance(terms,list) or not 2<=len(terms)<=4 or any(not isinstance(x,str) or not x.strip() or len(x)>30 for x in terms): raise ValueError()
        if not isinstance(ops,list) or len(ops)!=len(terms)-1 or any(x not in ("+","-") for x in ops): raise ValueError()
        data={"terms":terms,"ops":ops}
    if mode=="quiz":
        w=data.get("word")
        if not isinstance(w,str) or not w.strip() or len(w)>30: raise ValueError()
        data={"word":w}
    if len(json.dumps(data,ensure_ascii=False))>11000: raise ValueError()
    req=urllib.request.Request("https://api.deepseek.com/chat/completions",data=json.dumps({"model":MODEL,"messages":[{"role":"system","content":prompts[mode]},{"role":"user","content":json.dumps(data,ensure_ascii=False)}],"response_format":{"type":"json_object"},"max_tokens":3500,"stream":False}).encode(),headers={"Authorization":"Bearer "+KEY,"Content-Type":"application/json"},method="POST")
    with urllib.request.urlopen(req,timeout=80) as r: obj=json.load(r)
    result=json.loads(obj["choices"][0]["message"]["content"])
    if not isinstance(result,dict): raise ValueError()
    return result
class Handler(BaseHTTPRequestHandler):
    def origin_ok(self):
        o=self.headers.get("Origin","")
        return not o or o=="http://"+self.headers.get("Host","") or o==ORIGIN
    def cors(self):
        if ORIGIN and self.headers.get("Origin")==ORIGIN:
            self.send_header("Access-Control-Allow-Origin",ORIGIN)
            self.send_header("Vary","Origin")
    def send_json(self,code,obj):
        b=json.dumps(obj,ensure_ascii=False).encode()
        self.send_response(code);self.cors()
        self.send_header("Content-Type","application/json; charset=utf-8")
        self.send_header("Content-Length",str(len(b)))
        self.send_header("Cache-Control","no-store")
        self.end_headers();self.wfile.write(b)
    def do_OPTIONS(self):
        if not self.origin_ok(): return self.send_json(403,{"error":"来源未获许可"})
        self.send_response(204);self.cors()
        self.send_header("Access-Control-Allow-Methods","GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers","Content-Type, X-Lab-Token")
        self.end_headers()
    def do_GET(self):
        path=self.path.split("?")[0]
        if path=="/api/status":
            if not self.origin_ok(): return self.send_json(403,{"error":"来源未获许可"})
            return self.send_json(200,{"ready":bool(KEY),"requiresToken":bool(TOKEN)})
        files={"/":("index.html","text/html"),"/index.html":("index.html","text/html"),"/style.css":("style.css","text/css"),"/app.js":("app.js","application/javascript"),"/content.js":("content.js","application/javascript")}
        if path not in files: return self.send_json(404,{"error":"不存在"})
        name,typ=files[path];b=(ROOT/name).read_bytes()
        self.send_response(200);self.send_header("Content-Type",typ+"; charset=utf-8")
        self.send_header("Content-Length",str(len(b)));self.send_header("X-Content-Type-Options","nosniff")
        self.end_headers();self.wfile.write(b)
    def do_POST(self):
        global active
        if self.path!="/api/experiment": return self.send_json(404,{"error":"不存在"})
        if not self.origin_ok(): return self.send_json(403,{"error":"来源未获许可"})
        if TOKEN and not secrets.compare_digest(self.headers.get("X-Lab-Token",""),TOKEN): return self.send_json(401,{"error":"访问口令错误"})
        if not KEY: return self.send_json(503,{"error":"后端未配置 DeepSeek"})
        try:
            n=int(self.headers.get("Content-Length","0"))
            if not 0<n<=20000: raise ValueError()
            body=json.loads(self.rfile.read(n))
            if not isinstance(body,dict): raise ValueError()
        except (ValueError,TypeError): return self.send_json(400,{"error":"请求格式错误或过长"})
        with LOCK:
            now=time.monotonic();hits[:]=[t for t in hits if now-t<60]
            if len(hits)>=15 or active>=3: return self.send_json(429,{"error":"请求过多"})
            hits.append(now);active+=1
        try: self.send_json(200,call_api(body.get("mode"),body.get("data")))
        except urllib.error.HTTPError as e: self.send_json(502,{"error":f"DeepSeek HTTP {e.code}，请检查账户和模型设置"})
        except (ValueError,KeyError,TypeError,IndexError): self.send_json(400,{"error":"输入或返回格式错误"})
        except Exception: self.send_json(502,{"error":"连接 DeepSeek 失败"})
        finally:
            with LOCK: active-=1
    def log_message(self,*args): pass
if __name__=="__main__":
    print(f"http://{HOST}:{PORT}")
    ThreadingHTTPServer((HOST,PORT),Handler).serve_forever()
