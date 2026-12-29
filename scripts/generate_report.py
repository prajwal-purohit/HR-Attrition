"""Reproduce both original notebook experiments and export aggregate demonstration data.
Run only with trusted repository model artifacts. No real employee scoring endpoint.
"""
from pathlib import Path
import json,pickle,warnings
import numpy as np,pandas as pd,sklearn
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder,StandardScaler
from sklearn.ensemble import RandomForestClassifier,GradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import confusion_matrix,roc_auc_score
ROOT=Path(__file__).resolve().parents[1]
df=pd.read_csv(ROOT/'data/HR.csv',encoding='utf-8-sig')
X=df.drop(columns=['Attrition','EmployeeCount','EmployeeNumber','Over18','StandardHours'])
y=(df.Attrition=='Yes').astype(int)
Xtr,Xte,ytr,yte=train_test_split(X,y,test_size=.2,random_state=42)
def load(p):
 with warnings.catch_warnings(record=True) as w:
  obj=pickle.load(open(ROOT/'models'/p,'rb'))
 return obj,[str(i.message) for i in w]
def stats(y,p,t):
 pred=p>=t
 tn,fp,fn,tp=confusion_matrix(y,pred,labels=[0,1]).ravel()
 n=tn+fp+fn+tp
 return dict(threshold=t,accuracy=round(float((tn+tp)/n),5),precision=round(float(tp/(tp+fp)) if tp+fp else 0,5),recall=round(float(tp/(tp+fn)) if tp+fn else 0,5),f1=round(float(2*tp/(2*tp+fp+fn)) if 2*tp+fp+fn else 0,5),matrix=[[int(tn),int(fp)],[int(fn),int(tp)]])
rfpre,rfwarn=load('preprocessor_tree.pkl')
rf=RandomForestClassifier(n_estimators=100,criterion='gini',max_depth=5,random_state=42).fit(rfpre.transform(Xtr),ytr)
pickle.dump(rf,open(ROOT/'models/random_forest_reproduced.pkl','wb'))
num=X.select_dtypes('number').columns.tolist()
cat=[c for c in X if c not in num]
gbpre=ColumnTransformer([('cat',OneHotEncoder(handle_unknown='ignore',sparse_output=False),cat),('num',StandardScaler(),num)]).fit(Xtr)
pickle.dump(gbpre,open(ROOT/'models/gradient_preprocessor_rebuilt.pkl','wb'))
gb,gbwarn=load('gradient_boosting_model.pkl')
assert gb.n_features_in_==len(gbpre.get_feature_names_out()),'Gradient Boosting feature mismatch'
bundle=[('rf','Random Forest',rfpre,rf,'Reproduced from the original Random Forest notebook with the recovered original preprocessor.'),('gb','Gradient Boosting',gbpre,gb,'Original saved classifier; preprocessing rebuilt using the repository build_preprocessor.py recipe.')]
# Preset hypothetical profiles only, not identifiable employee records.
base={c:(int(X[c].median()) if c in num else str(X[c].mode().iloc[0])) for c in X}
base.update(YearsAtCompany=5,TotalWorkingYears=10,YearsInCurrentRole=3,YearsSinceLastPromotion=1,YearsWithCurrManager=3)
profiles=[
 ('balanced','Balanced work pattern','No overtime; strong job satisfaction and work–life balance.',dict(OverTime='No',JobSatisfaction=4,WorkLifeBalance=4,EnvironmentSatisfaction=4)),
 ('overtime','High workload','Overtime with lower satisfaction and work–life balance.',dict(OverTime='Yes',JobSatisfaction=1,WorkLifeBalance=1,EnvironmentSatisfaction=2)),
 ('new','Early career','A new role and shorter tenure; all values are hypothetical.',dict(YearsAtCompany=1,TotalWorkingYears=2,YearsInCurrentRole=1,YearsSinceLastPromotion=0,YearsWithCurrManager=1,JobLevel=1,OverTime='No')),
 ('experienced','Established role','Longer tenure and consistent satisfaction.',dict(YearsAtCompany=12,TotalWorkingYears=16,YearsInCurrentRole=8,YearsSinceLastPromotion=3,YearsWithCurrManager=5,JobSatisfaction=3,OverTime='No'))
]
rows=[]; scenario=[dict(id=i,title=t,description=d,values={k:v for k,v in ch.items()},scores={}) for i,t,d,ch in profiles]
for key,name,pre,model,detail in bundle:
 p=model.predict_proba(pre.transform(Xte))[:,list(model.classes_).index(1)]
 metrics=[stats(yte,p,round(t,2)) for t in np.arange(.1,.901,.05)]
 names=[n.split('__',1)[-1] for n in pre.get_feature_names_out()]
 inds=np.argsort(model.feature_importances_)[-8:][::-1]
 rows.append(dict(id=key,name=name,detail=detail,features=len(names),auc=round(float(roc_auc_score(yte,p)),5),metrics=metrics,importance=[dict(name=names[i],value=round(float(model.feature_importances_[i]),5)) for i in inds]))
 for entry,(_,_,_,ch) in zip(scenario,profiles):
  frame=pd.DataFrame([{**base,**ch}],columns=X.columns)
  entry['scores'][key]=round(float(model.predict_proba(pre.transform(frame))[0,list(model.classes_).index(1)]),5)
 group=[]
for field in ['Department','OverTime','JobSatisfaction','WorkLifeBalance']:
 group.append(dict(field=field,values=[dict(name=str(k),count=int(len(g)),rate=round(float((g.Attrition=='Yes').mean()),5)) for k,g in df.groupby(field)]))
obj=dict(dataset=dict(total=len(df),attrition=int(y.sum()),stay=int((1-y).sum()),rate=round(float(y.mean()),5),holdout=len(yte),holdoutAttrition=int(yte.sum()),baseline=round(float(1-yte.mean()),5),groups=group),models=rows,scenarios=scenario,version=sklearn.__version__,notice='Educational benchmark only. No employee decisions, individual data collection or batch scoring. Scores are uncalibrated, not reliable personal probabilities. The saved artifacts use different training versions; this reproduction uses the version listed here.')
(ROOT/'public/report.json').write_text(json.dumps(obj,indent=2),encoding='utf-8')
print(json.dumps({m['name']:next(t for t in m['metrics'] if t['threshold']==.5) for m in rows},indent=2))
