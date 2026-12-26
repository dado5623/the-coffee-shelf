# Træner startpunktet for smagsprofilen og tip-modellen (motor.js) på to åbne datasæt og skriver tallene i vaegte.js.
# Kør kun igen, hvis modellen eller data ændres: python3 traen.py coffee_survey.csv cotter_dataset.csv
#  1. Great American Coffee Taste Test (James Hoffmann og Cometeer, 2023), fra github.com/rfordatascience/tidytuesday, 2024-05-14:
#     folk, der svarede på, hvad de er til, og derefter gav fire kaffer point fra 1 til 5 uden at vide, hvad de var
#  2. Cotter, Batali, Ristenpart og Guinard, UC Davis, doi.org/10.25338/B8993H (CC0): 118 personer smagte 27 bryg af samme kaffe
import json,sys
import numpy as np,pandas as pd
def survey(f):
    d=pd.read_csv(f)
    G={'Fruity':0,'Juicy':0,'Bright':0,'Floral':0,'Chocolatey':1,'Nutty':1,'Sweet':2,'Caramalized':2,'Bold':3,'Full Bodied':3}
    K={'Weak':0,'Somewhat light':0,'Medium':1,'Somewhat strong':2,'Very strong':2}
    P=d[[f'coffee_{c}_personal_preference' for c in 'abcd']].values.astype(float);g=d['style'].map(G);k=d.strength.map(K)
    ok=~np.isnan(P).any(1)&g.notna().values&k.notna().values;return P[ok],g[ok].astype(int).values,k[ok].astype(int).values
# Kaffe A er lys og vasket, B mellem, C mørk og D lys og bærtørret. Point = grund + lys·z1 + natur·z2 + mørk·z3 for hver person
AKSE=np.array([[1,1,0,0],[1,-1,0,0],[1,-1,0,1],[1,1,1,0]],float)
def smag(P,g,k,stoej):
    A=np.c_[np.ones(len(P)),g==1,g==2,g==3,k==0,k==2].astype(float);B=np.linalg.lstsq(A,P,rcond=None)[0];C=np.cov((P-A@B).T);X=np.linalg.inv(AKSE);M=(X@B.T).T
    return{'frugt':M[0],'choko':M[0]+M[1],'soed':M[0]+M[2],'kraft':M[0]+M[3]},{'let':M[4],'kraft':M[5]},X@(C-stoej**2*np.eye(4))@X.T
# Hvor meget flere eller færre point giver den samme person, når koppen virker ét trin mere syrlig eller bitter? Tallet er [syre, bitter]
def haeld(f):
    d=pd.read_csv(f);G={'Fruity':'frugt','Juicy':'frugt','Bright':'frugt','Floral':'frugt','Chocolatey':'choko','Nutty':'choko','Sweet':'soed','Caramalized':'soed','Bold':'kraft','Full Bodied':'kraft'};U={}
    r=pd.concat([pd.DataFrame({'id':d.index,'g':d['style'].map(G),'syre':d[f'coffee_{c}_acidity'],'bit':d[f'coffee_{c}_bitterness'],'p':d[f'coffee_{c}_personal_preference']}) for c in 'abcd']).dropna()
    for n in('syre','bit','p'):r[n]-=r.groupby('id')[n].transform('mean')
    for g,x in r.groupby('g'):U[g]=np.linalg.lstsq(x[['syre','bit']].values,x.p.values,rcond=None)[0].round(3).tolist()
    return U
def personer(y,X,J,it=300):
    # y = X(b+u_person)+støj med EM: b er alles, og u er den enkeltes afvigelse
    p=X.shape[1];b=np.linalg.lstsq(X,y,rcond=None)[0];O=np.eye(p)*.05;s=np.var(y-X@b);G=[np.where(J==j)[0] for j in np.unique(J)]
    for _ in range(it):
        A=np.zeros((p,p));c=np.zeros(p);S=np.zeros((p,p));r2=0;Oi=np.linalg.inv(O)
        for g in G:
            Z=X[g];V=np.linalg.inv(Z.T@Z/s+Oi);u=V@Z.T@(y[g]-Z@b)/s;S+=np.outer(u,u)+V;r=y[g]-Z@(b+u);r2+=r@r+np.trace(Z@V@Z.T);A+=Z.T@Z;c+=Z.T@(y[g]-Z@u)
        O=S/len(G);b=np.linalg.solve(A,c);s=r2/len(y)
    return b,np.sqrt(np.diag(O)),np.sqrt(s)
def davis(f):
    d=pd.read_csv(f).rename(columns={'TDS__1':'TDS','Percent Extraction':'PE'});J=d.Judge.values;X=np.c_[np.ones(len(d)),d.PE-20,(d.TDS-1.25)/.1]
    a=(d.Acidity-3).values.astype(float);k=(d['Flavor.intensity']-3).values.astype(float);p=lambda v:np.maximum(v,0)**2
    # Hvad koster en fejl? Point på 9-skalaen mod kvadratet på fejlen, inden for hver person. Halvdelen er stjerner på 5-skalaen
    Z=pd.DataFrame(np.c_[p(a),p(-a),p(k),p(-k),d.Bitter,d.Astringent].astype(float));y=d.Liking.astype(float);y=y-y.groupby(J).transform('mean');Z=Z-Z.groupby(J).transform('mean')
    b=np.linalg.lstsq(Z.values,y.values,rcond=None)[0];st=float((y-Z.values@b).std()/2)
    return dict(zip(['sur','flad','kraftig','tynd','bitter','toer'],-b/2)),st,{n:personer(v,X,J) for n,v in[('syre',a),('styrke',k)]}
if __name__=='__main__':
    P,g,k=survey(sys.argv[1]);straf,stoej,F=davis(sys.argv[2]);S,K,C=smag(P,g,k,stoej);r=lambda x,n=3:np.round(x,n).tolist()
    U={'n':[len(P),118],'svar':{a:r(v) for a,v in S.items()},'styrke':{a:r(v) for a,v in K.items()},'kov':r(C),'haeld':haeld(sys.argv[1]),'straf':{a:round(float(v),3) for a,v in straf.items()},'stoej':round(stoej,3),
       'davis':{n:{'udtraek':r(b[1]),'styrke':r(b[2]),'personer':r(sd),'stoej':r(s)} for n,(b,sd,s) in F.items()}}
    open('vaegte.js','w').write('// Lavet af traen.py. Ret ikke tallene i hånden.\nconst VAEGTE='+json.dumps(U,ensure_ascii=False,separators=(',',':'))+';\n');print(open('vaegte.js').read())
