import ctypes, json, os, time, urllib.request, numpy as np
from concurrent.futures import ThreadPoolExecutor
_l=ctypes.CDLL(os.path.join(os.path.dirname(os.path.abspath(__file__)),'libbl.so'))
def giai(b):
    n=_l.bl_nbytes(b); o=ctypes.create_string_buffer(n); r=_l.bl_dec(b,len(b),o,n)
    if r!=n: raise RuntimeError(f'giải nén lỗi {r}')
    return o.raw
def tai(u):
    for k in range(6):
        try: return urllib.request.urlopen(u,timeout=180).read()
        except Exception as e: err=e; time.sleep(1.5**k)
    raise err
class Kho:
    def __init__(s,goc):
        s.goc=goc.rstrip('/')+'/'; s.m=json.loads(tai(s.goc+'.zmetadata'))['metadata']
    def meta(s,t): return s.m[t+'/.zarray']
    def khoi(s,t,*i):
        m=s.meta(t); i=tuple(i)+(0,)*(len(m['chunks'])-len(i)); return np.frombuffer(giai(tai(s.goc+t+'/'+'.'.join(map(str,i)))),m['dtype']).reshape(m['chunks'])
    def truc(s,t):
        m=s.meta(t); return np.concatenate([s.khoi(t,i) for i in range(-(-m['shape'][0]//m['chunks'][0]))])[:m['shape'][0]]
WB='https://storage.googleapis.com/weatherbench2/datasets/'
