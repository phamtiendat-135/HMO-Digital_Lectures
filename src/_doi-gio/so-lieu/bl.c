// Giai nen Blosc1 (LZ4, byte-shuffle) toi thieu
#include <stdint.h>
#include <string.h>
#include <stdlib.h>
static int lz4d(const uint8_t*s,int n,uint8_t*d,int cap){
  const uint8_t*e=s+n; uint8_t*o=d,*oe=d+cap;
  while(s<e){ unsigned t=*s++; size_t l=t>>4; if(l==15){unsigned b;do{ if(s>=e) return -1; b=*s++;l+=b;}while(b==255);}
    if(l>(size_t)(e-s)||l>(size_t)(oe-o)) return -2; memcpy(o,s,l);o+=l;s+=l; if(s>=e)break;
    if(e-s<2) return -3; unsigned off=s[0]|(s[1]<<8);s+=2; if(!off||off>(size_t)(o-d)) return -4;
    size_t m=t&15; if(m==15){unsigned b;do{ if(s>=e) return -5; b=*s++;m+=b;}while(b==255);} m+=4;
    if(m>(size_t)(oe-o)) return -6; const uint8_t*r=o-off; if(off>=m){memcpy(o,r,m);o+=m;} else while(m--)*o++=*r++; }
  return (int)(o-d);
}
static int32_t rd(const uint8_t*p){int32_t v;memcpy(&v,p,4);return v;}
int bl_nbytes(const uint8_t*s){return rd(s+4);}
int bl_dec(const uint8_t*s,int n,uint8_t*d,int cap){
  if(n<16) return -10; int fl=s[2],ts=s[3]; int32_t nb=rd(s+4),bs=rd(s+8),cb=rd(s+12);
  if(nb>cap||cb>n) return -11; if(fl&2){memcpy(d,s+16,nb);return nb;}
  if((fl>>5)!=1) return -12; if(fl&4) return -13; if(bs<=0) return -14;
  int nbl=(nb+bs-1)/bs; uint8_t*tmp=malloc(bs+64);
  for(int b=0;b<nbl;b++){ int32_t bz=(b==nbl-1&&nb%bs)?nb%bs:bs; int left=(b==nbl-1&&nb%bs); int32_t p=rd(s+16+4*b);
    int split=(!(fl&16)&&ts<=16&&bz/ts>=128&&!left)?ts:1; int ne=bz/split; uint8_t*q=tmp;
    for(int k=0;k<split;k++){ if(p<0||p+4>cb){free(tmp);return -15;} int32_t c=rd(s+p);p+=4; if(c<0||c>cb-p){free(tmp);return -16;}
      if(c==ne) memcpy(q,s+p,ne); else {int r=lz4d(s+p,c,q,ne); if(r!=ne){free(tmp);return -17;}} p+=c;q+=ne; }
    uint8_t*o=d+(size_t)b*bs; if((fl&1)&&ts>1){int m=bz/ts; for(int j=0;j<ts;j++){const uint8_t*r=tmp+(size_t)j*m; for(int i=0;i<m;i++)o[i*ts+j]=r[i];} memcpy(o+m*ts,tmp+m*ts,bz-m*ts);} else memcpy(o,tmp,bz); }
  free(tmp); return nb;
}
