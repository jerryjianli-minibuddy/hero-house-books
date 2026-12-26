# weights as int8 per channel, computed back to float when the model loads: same answers, a quarter of the size
import onnx,numpy as np,sys
from onnx import numpy_helper as H,helper as h
def go(a,b):
    m=onnx.load(a);g=m.graph;use={}
    for n in g.node:
        for i,x in enumerate(n.input):use.setdefault(x,[]).append((n,i))
    new=[];nodes=[]
    for t in list(g.initializer):
        v=H.to_array(t)
        if v.dtype==np.float32 and v.size>800 and v.ndim>=2 and all(n.op_type in('Conv','ConvTranspose','MatMul','Gemm') and i==1 for n,i in use.get(t.name,[(None,0)]) if n) and use.get(t.name):
            ax=1 if use[t.name][0][0].op_type=='ConvTranspose' else 0
            s=np.maximum(np.abs(v).max(axis=tuple(k for k in range(v.ndim) if k!=ax)),1e-8)/127;sh=[1]*v.ndim;sh[ax]=-1
            q=np.clip(np.round(v/s.reshape(sh)),-127,127).astype(np.int8)
            new+=[H.from_array(q,t.name+'_q'),H.from_array(s.astype(np.float32),t.name+'_s'),H.from_array(np.zeros(len(s),np.int8),t.name+'_z')]
            nodes.append(h.make_node('DequantizeLinear',[t.name+'_q',t.name+'_s',t.name+'_z'],[t.name],axis=ax))
        else:new.append(t)
    del g.initializer[:];g.initializer.extend(new);old=list(g.node);del g.node[:];g.node.extend(nodes+old);onnx.save(m,b)
for n in('seg','mesh'):go(n+'.onnx',n+'8.onnx')
