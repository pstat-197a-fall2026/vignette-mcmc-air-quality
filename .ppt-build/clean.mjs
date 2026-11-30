import fs from 'node:fs/promises';
import path from 'node:path';
import {Presentation, PresentationFile} from '@oai/artifact-tool';

const p = Presentation.create({slideSize:{width:1280,height:720}});
const ink='#223045', muted='#566272', teal='#24567E', paper='#FFFFFF';
function txt(s,text,x,y,w,h,size,{color=ink,bold=false}={}) {
  const shape=s.shapes.add({geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{fill:'none',width:0}});
  shape.text=text;
  shape.text.style={typeface:'Arial',fontSize:size,color,bold,insets:{top:0,bottom:0,left:0,right:0},verticalAlignment:'middle'};
}
function slide(title) {
  const s=p.slides.add();
  s.background.fill=paper;
  if(title) txt(s,title,70,48,1140,72,49,{bold:true});
  return s;
}
function item(s,label,body,x,y,w) {
  txt(s,label,x,y,w,42,29,{bold:true,color:teal});
  txt(s,body,x,y+57,w,88,25);
}
async function img(s,file,x,y,w,h,alt) {
  s.images.add({blob:await fs.readFile('figures/'+file),contentType:'image/png',alt,fit:'contain',position:{left:x,top:y,width:w,height:h}});
}

let s=slide(null);
s.background.fill='#EDF3F7';
txt(s,'Hamiltonian\nMonte Carlo',72,114,850,235,94,{color:ink,bold:true});
txt(s,'A Bayesian analysis of Beijing air quality',76,375,1110,60,41,{color:teal});
txt(s,'James Liang, Jocelyn Lee, Christian Solares,\nErika Nares, and Runxin Shen',78,542,1080,78,25,{color:muted});

s=slide('What do we want to estimate?');
txt(s,'How much evidence is there for a negative wind-speed coefficient?',70,154,1120,90,35,{bold:true});
item(s,'Posterior distribution','Our updated uncertainty about the coefficient\nafter seeing the data.',72,284,650);
txt(s,'950 / 1,000',744,270,470,105,70,{bold:true,color:teal});
txt(s,'Example: 950 draws below zero\n≈ 95% posterior probability',751,378,455,85,26);
item(s,'Markov chain Monte Carlo','Generates posterior draws when direct sampling is difficult.',72,490,675);

s=slide('The Monte Carlo workflow');
const steps=['Define the quantity of interest','Specify the model and priors','Generate posterior draws','Evaluate each draw','Average and summarize'];
steps.forEach((v,i)=>txt(s,(i+1)+'   '+v,72,163+i*82,605,58,32,{bold:i===2,color:i===2?teal:ink}));
item(s,'The posterior ratio','The same posterior normalizing constant\nappears at both points and cancels.',670,205,545);
item(s,'Symmetric random walk','Candidate score 6, current score 10\nAcceptance probability = 6 / 10 = 60%',670,382,545);

s=slide('A random walk and an HMC trajectory');
txt(s,'Random-walk proposal',72,143,540,48,31,{bold:true,color:teal});
txt(s,'Hamiltonian trajectory',664,143,540,48,31,{bold:true,color:teal});
await img(s,'Random walk example.png',72,206,540,347,'Random walk illustration from the vignette');
await img(s,'HMC example.png',664,206,540,347,'Hamiltonian trajectory illustration from the vignette');
txt(s,'HMC uses the slope to build a proposal, then checks the change in energy.',72,592,1140,60,29);

s=slide('The three Beijing monitoring stations');
txt(s,'Tiantan, Wanshouxigong, and Wanliu',72,143,1140,58,37,{bold:true,color:teal});
txt(s,'Transformed PM2.5 = station baseline + weather terms + error',72,235,1140,68,36,{bold:true});
item(s,'A   Hand-coded HMC in R','Wind speed, rainfall, and pressure\nFilters hourly coverage before modeling.',72,368,553);
item(s,'B   brms with Stan','Temperature, dew point, and wind speed\nImputes missing hourly values before aggregation.',662,368,552);
txt(s,'The hierarchical model shares information across station baselines.',72,580,1136,57,29);

s=slide('Weather coefficients from HMC and OLS');
await img(s,'coef_comparison.png',65,144,766,454,'Regression coefficient comparison for pooled OLS, station fixed-effects OLS, and hand-coded HMC');
item(s,'OLS benchmarks','Pooled OLS: one baseline\nFixed effects: one per station',848,210,365);
item(s,'Hierarchical HMC','Weather slope estimates were\nbroadly similar across methods.',848,410,365);

s=slide('Weather coefficients from brms');
await img(s,'cmdstan_hmc/regression_coefficients.png',66,143,752,455,'Posterior coefficient distributions for temperature, dew point, and wind speed');
item(s,'Negative associations','Temperature and wind speed',837,209,375);
item(s,'Positive association','Dew point',837,370,375);
txt(s,'Four chains with 1,000 retained draws each',71,608,1050,53,27,{color:muted});

s=slide('Posterior predictive check');
await img(s,'cmdstan_hmc/posterior_predictive.png',66,141,743,493,'Observed and replicated response distributions for the brms model');
item(s,'Chain agreement','Trace plots show overlap.\nReported R̂ values are near 1.',835,211,375);
item(s,'Predictive fit','Replicated distributions resemble\nthe observed distribution.',835,392,375);

s=slide('What we found');
item(s,'HMC','We ran HMC by hand in R and through Stan with brms.',72,182,1120);
item(s,'Weather coefficients','Hand-coded HMC and its OLS benchmarks gave broadly similar slope estimates.',72,340,1120);
item(s,'Station baselines','Both hierarchical analyses estimated the lowest baseline at Wanliu.',72,498,1120);

const candidatePath=path.resolve('.ppt-build/candidate-clean.pptx');
await (await PresentationFile.exportPptx(p)).save(candidatePath);
const skill='/Users/shenrunxin/.codex/plugins/cache/openai-primary-runtime/presentations/26.1123.11515/skills/presentations';
const {finalizePresentation}=await import(skill+'/container_tools/artifact_tool_utils.mjs');
await finalizePresentation({
  workspaceDir:process.cwd(),candidatePath,
  finalPath:path.resolve('output/Beijing_Air_Quality_HMC_Clean.pptx'),
  pythonExecutable:'/Users/shenrunxin/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3',
  integrityValidatorPath:skill+'/container_tools/inspect_presentation_package_integrity.py',
  layoutValidatorPath:skill+'/container_tools/inspect_presentation_layout_geometry.py',
  layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-heading-fit'],
  explicitTotalSlideCount:9,fontPolicy:{basis:'design',families:['Arial']},
  verifyArtifactToolImport:true,receiptPath:path.resolve('.ppt-build/validation-clean.json'),
});
