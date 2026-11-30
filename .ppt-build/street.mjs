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
txt(s,'On windier days in Beijing, do we tend to see lower PM2.5?',70,135,1120,62,33,{bold:true});
txt(s,'We estimate the probability that the wind-speed coefficient is negative.',72,198,1120,49,26,{color:muted});
item(s,'Posterior distribution','The prior describes what we expect before seeing data.\nThe likelihood measures how well values fit the data.\nTogether they give the posterior.',72,287,645);
item(s,'Markov chain Monte Carlo','MCMC generates draws we can use to estimate that probability.',72,475,610);
s.images.add({blob:await fs.readFile('.ppt-build/windy-beijing.png'),contentType:'image/png',alt:'AI-generated illustration of a cyclist on a windy residential street in Beijing',fit:'cover',position:{left:742,top:258,width:462,height:248}});
txt(s,'AI-generated illustration',744,512,460,26,17,{color:muted});
txt(s,'950 / 1,000 ≈ 95%',742,547,462,60,47,{bold:true,color:teal});
txt(s,'Illustrative example with 950 draws below zero',744,609,460,50,22);

s=slide('The Monte Carlo workflow');
const steps=['Define the quantity of interest','Specify the model and priors','Generate posterior draws','Evaluate each draw','Average and summarize'];
steps.forEach((v,i)=>txt(s,(i+1)+'   '+v,72,163+i*82,605,58,32,{bold:i===2,color:i===2?teal:ink}));
item(s,'The posterior ratio','The same posterior normalizing constant\nappears at both points and cancels.',670,205,545);
item(s,'Symmetric random walk','Candidate score 6, current score 10\nAcceptance probability = 6 / 10 = 60%',670,382,545);

txt(s,'If the proposal is rejected, record the current value again.',670,545,545,76,24,{color:muted});

s=slide('A random walk and an HMC trajectory');
txt(s,'Random-walk proposal',72,143,540,48,31,{bold:true,color:teal});
txt(s,'Hamiltonian trajectory',664,143,540,48,31,{bold:true,color:teal});
await img(s,'Random walk example.png',72,206,540,347,'Random walk illustration from the vignette');
await img(s,'HMC example.png',664,206,540,347,'Hamiltonian trajectory illustration from the vignette');
txt(s,'HMC draws a random momentum and uses the gradient to simulate a trajectory.\nThe change in total energy determines the acceptance probability.',72,575,1140,94,27);

s=slide('The three Beijing monitoring stations');
txt(s,'Tiantan, Wanshouxigong, and Wanliu',72,143,1140,58,37,{bold:true,color:teal});
txt(s,'Transformed PM2.5 = station baseline + weather terms + error',72,235,1140,68,36,{bold:true});
item(s,'A   Hand-coded HMC in R','Wind speed, rainfall, and pressure\nKeeps days with at least 18 hourly records.',72,368,553);
item(s,'B   brms with Stan','Temperature, dew point, and wind speed\nFills missing hourly values, then computes daily averages.',662,368,552);
txt(s,'The station baselines come from a shared distribution. This lets the three stations borrow information from each other.',72,565,1136,96,27);

s=slide('Weather coefficients from HMC and OLS');
await img(s,'coef_comparison.png',65,144,766,454,'Regression coefficient comparison for pooled OLS, station fixed-effects OLS, and hand-coded HMC');
item(s,'OLS benchmarks','Pooled OLS: one baseline\nFixed effects: one per station',848,210,365);
item(s,'Hierarchical HMC','Wind speed had the largest negative coefficient in all three fits.',848,410,365);

txt(s,'The three models gave broadly similar weather slope estimates.',72,604,1136,52,26,{color:muted});

s=slide('Weather coefficients from brms');
await img(s,'cmdstan_hmc/regression_coefficients.png',66,143,752,455,'Posterior coefficient distributions for temperature, dew point, and wind speed');
item(s,'Negative associations','Temperature: −0.90\nWind speed: −0.29',837,209,375);
item(s,'Positive association','Dew point: +0.88',837,370,375);
txt(s,'Posterior means on the standardized scale. Four chains, 1,000 retained draws each.',71,608,1050,53,27,{color:muted});

s=slide('Estimated baselines by station');
await img(s,'station_baselines.png',66,142,760,480,'Posterior distributions of station baselines from hand-coded HMC');
item(s,'Hand-coded HMC','Tiantan ranked highest, followed by Wanshouxigong and Wanliu.',848,176,365);
item(s,'brms fit','Wanliu also had the lowest estimated baseline in the second analysis.',848,413,365);

s=slide('Did the chains mix?');
await img(s,'cmdstan_hmc/trace_plots.png',65,136,755,523,'Trace plots for the four brms chains');
item(s,'What to look for','Chains should overlap and explore a similar range across iterations.',842,160,375);
item(s,'What we saw','Weather slopes showed good overlap. The station-level standard deviation varied more.',842,331,375);
txt(s,'Reported R̂ values were below 1.003.',842,556,375,74,25,{color:muted});

s=slide('Posterior predictive check');
await img(s,'cmdstan_hmc/posterior_predictive.png',66,141,743,493,'Observed and replicated response distributions for the brms model');
item(s,'Observed vs. simulated','Dark line: observed data\nLight lines: 200 datasets simulated from the fitted model',835,180,375);
item(s,'Overall fit','The simulated distributions follow the main shape of transformed PM2.5.',835,406,375);

s=slide('What we found');
item(s,'HMC','We ran HMC by hand in R and through Stan with brms.',72,182,1120);
item(s,'Weather coefficients','Hand-coded HMC and its OLS benchmarks gave broadly similar slope estimates.',72,340,1120);
item(s,'Station baselines','Both hierarchical fits estimated the lowest baseline at Wanliu.\nPosterior draws describe uncertainty around those station baselines.',72,498,1120);

for (const [i, slide] of p.slides.items.entries()) {
  const png = await p.export({slide,format:'png',scale:0.6});
  await fs.writeFile('.ppt-build/street-'+(i+1)+'.png',new Uint8Array(await png.arrayBuffer()));
}
const candidatePath=path.resolve('.ppt-build/candidate-street.pptx');
await (await PresentationFile.exportPptx(p)).save(candidatePath);
const skill='/Users/shenrunxin/.codex/plugins/cache/openai-primary-runtime/presentations/26.1123.11515/skills/presentations';
const {finalizePresentation}=await import(skill+'/container_tools/artifact_tool_utils.mjs');
await finalizePresentation({
  workspaceDir:process.cwd(),candidatePath,
  finalPath:path.resolve('output/Beijing_Air_Quality_HMC_With_Street_Photo.pptx'),
  pythonExecutable:'/Users/shenrunxin/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3',
  integrityValidatorPath:skill+'/container_tools/inspect_presentation_package_integrity.py',
  layoutValidatorPath:skill+'/container_tools/inspect_presentation_layout_geometry.py',
  layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-heading-fit'],
  explicitTotalSlideCount:11,fontPolicy:{basis:'design',families:['Arial']},
  verifyArtifactToolImport:true,receiptPath:path.resolve('.ppt-build/validation-street.json'),
});
