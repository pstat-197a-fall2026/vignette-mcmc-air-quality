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
function slide(title,notes,source) {
  const s=p.slides.add();
  s.background.fill=paper;
  if(title) txt(s,title,70,48,1140,72,49,{bold:true});
  s.speakerNotes.text=notes+'\n\nSource: '+source;
  return s;
}
function item(s,label,body,x,y,w) {
  txt(s,label,x,y,w,42,29,{bold:true,color:teal});
  txt(s,body,x,y+57,w,88,25);
}
async function img(s,file,x,y,w,h,alt) {
  s.images.add({blob:await fs.readFile('figures/'+file),contentType:'image/png',alt,fit:'contain',position:{left:x,top:y,width:w,height:h}});
}

let s=slide(null,`0:00–0:25
Our group used data from three air quality stations in Beijing. We wanted to see how daily PM2.5 varies with the weather and how much the baseline differs by station. I’ll spend the first few minutes on how we got our estimates, then I’ll show you what we found.`,'vignette.qmd, Introduction');
s.background.fill='#EDF3F7';
txt(s,'Hamiltonian\nMonte Carlo',72,114,850,235,94,{color:ink,bold:true});
txt(s,'A Bayesian analysis of Beijing air quality',76,375,1110,60,41,{color:teal});
txt(s,'James Liang, Jocelyn Lee, Christian Solares,\nErika Nares, and Runxin Shen',78,542,1080,78,25,{color:muted});

s=slide('What do we want to estimate?',`0:25–1:15
Let’s take wind speed, since we used it in both models. If the wind coefficient is negative, windier days tend to have lower PM2.5 in our model, holding the other variables fixed. How sure are we about that sign? The prior describes our assumptions about the coefficient before seeing the data. The likelihood describes how compatible the observations are with different coefficient values. Together they give a posterior distribution, which describes the remaining uncertainty. If we could draw a thousand posterior samples and nine hundred fifty were negative, we would estimate that probability at ninety-five percent. This is a hypothetical example. Monte Carlo is the averaging idea. MCMC gives us a way to get those draws when direct sampling is difficult.`,'vignette.qmd, Introduction');
txt(s,'How much evidence is there for a negative wind-speed coefficient?',70,154,1120,90,35,{bold:true});
item(s,'Posterior distribution','Our updated uncertainty about the coefficient\nafter seeing the data.',72,284,650);
txt(s,'950 / 1,000',744,270,470,105,70,{bold:true,color:teal});
txt(s,'Example: 950 draws below zero\n≈ 95% posterior probability',751,378,455,85,26);
item(s,'Markov chain Monte Carlo','Generates posterior draws when direct sampling is difficult.',72,490,675);

s=slide('The Monte Carlo workflow',`1:15–2:25
First, choose the quantity of interest. Second, specify the model and prior. Third, sample the unknown parameters. Fourth, record whether each wind coefficient is negative. Finally, average those indicators. MCMC handles step three. Bayes’ rule gives the posterior density as likelihood times prior divided by a normalizing constant. That constant can be hard to compute, but it cancels when we divide the densities at two parameter values. With a symmetric random walk, a candidate with a score of six compared with the current score of ten is accepted with sixty percent probability. Otherwise the chain records the current value again. Accepting some lower-density candidates helps the chain explore. Because consecutive draws are related, we inspect trace plots for chains that get stuck or explore different regions.`,'vignette.qmd, Monte Carlo & MCMC Workflow');
const steps=['Define the quantity of interest','Specify the model and priors','Generate posterior draws','Evaluate each draw','Average and summarize'];
steps.forEach((v,i)=>txt(s,(i+1)+'   '+v,72,163+i*82,605,58,32,{bold:i===2,color:i===2?teal:ink}));
item(s,'The posterior ratio','The same posterior normalizing constant\nappears at both points and cancels.',670,205,545);
item(s,'Symmetric random walk','Candidate score 6, current score 10\nAcceptance probability = 6 / 10 = 60%',670,382,545);

s=slide('A random walk and an HMC trajectory',`2:25–3:20
A random walk proposes nearby moves without using the slope of the posterior. HMC starts by drawing a random momentum. Imagine a particle moving across a landscape whose height is the negative log posterior. The gradient tells the algorithm how to update the momentum as the particle travels. A sequence of numerical steps, called leapfrog steps, produces a candidate farther away. The sampler then compares the total energy at the start and end to decide whether to accept the move. Gradients guide the whole trajectory, and the momentum lets it move through a high-density region even when part of the path goes uphill.`,'vignette.qmd, HMC workflow and original illustrations');
txt(s,'Random-walk proposal',72,143,540,48,31,{bold:true,color:teal});
txt(s,'Hamiltonian trajectory',664,143,540,48,31,{bold:true,color:teal});
await img(s,'Random walk example.png',72,206,540,347,'Random walk illustration from the vignette');
await img(s,'HMC example.png',664,206,540,347,'Hamiltonian trajectory illustration from the vignette');
txt(s,'HMC uses the slope to build a proposal, then checks the change in energy.',72,592,1140,60,29);

s=slide('The three Beijing monitoring stations',`3:20–4:10
Both analyses use daily records from Tiantan, Wanshouxigong, and Wanliu in the UCI Beijing air quality dataset. We model a log-transformed PM2.5 response with common weather slopes and a baseline that varies by station. The baseline is the expected response when the standardized weather variables are zero. Station intercepts come from a shared distribution, so station estimates can borrow information from each other. The approaches share that structure, but they use different weather predictors and preprocessing. The hand-coded analysis keeps days with at least eighteen hourly records and positive daily PM2.5. The brms analysis imputes missing hourly values before averaging by day.`,'vignette.qmd, Application and both Hierarchical Model and HMC Setup sections');
txt(s,'Tiantan, Wanshouxigong, and Wanliu',72,143,1140,58,37,{bold:true,color:teal});
txt(s,'Transformed PM2.5 = station baseline + weather terms + error',72,235,1140,68,36,{bold:true});
item(s,'A   Hand-coded HMC in R','Wind speed, rainfall, and pressure\nFilters hourly coverage before modeling.',72,368,553);
item(s,'B   brms with Stan','Temperature, dew point, and wind speed\nImputes missing hourly values before aggregation.',662,368,552);
txt(s,'The hierarchical model shares information across station baselines.',72,580,1136,57,29);

s=slide('Weather coefficients from HMC and OLS',`4:10–5:05
We first fit two ordinary least squares benchmarks. Pooled OLS gives all stations the same intercept. Station fixed effects give each station a separate intercept. Our hierarchical model estimates separate station intercepts with partial pooling. We coded the log posterior, its gradient, the leapfrog updates, and the acceptance test in R. We tuned the sampler during warm-up and used the later draws for inference. In the plot, compare the three estimates for each standardized weather predictor. They are broadly similar across methods. The HMC draws also let us summarize uncertainty in the station baselines, with the estimated ordering of Tiantan, Wanshouxigong, then Wanliu.`,'vignette.qmd, Approach A and figures/coef_comparison.png');
await img(s,'coef_comparison.png',65,144,766,454,'Regression coefficient comparison for pooled OLS, station fixed-effects OLS, and hand-coded HMC');
item(s,'OLS benchmarks','Pooled OLS: one baseline\nFixed effects: one per station',848,210,365);
item(s,'Hierarchical HMC','Weather slope estimates were\nbroadly similar across methods.',848,410,365);

s=slide('Weather coefficients from brms',`5:05–6:00
For the second approach, brms translates the model to Stan, which runs NUTS, a version of HMC that adapts the trajectory length. We used four chains and retained a thousand samples per chain after warm-up. In these posterior distributions, temperature and wind speed have negative conditional associations with the response, and dew point has a positive association. In this fit we take log one plus daily PM2.5, then standardize it. The weather predictors are standardized as well. These coefficients describe associations after conditioning on the other terms in the model. The model also estimates higher baselines at Tiantan and Wanshouxigong than at Wanliu.`,'vignette.qmd, Approach B and figures/cmdstan_hmc/regression_coefficients.png');
await img(s,'cmdstan_hmc/regression_coefficients.png',66,143,752,455,'Posterior coefficient distributions for temperature, dew point, and wind speed');
item(s,'Negative associations','Temperature and wind speed',837,209,375);
item(s,'Positive association','Dew point',837,370,375);
txt(s,'Four chains with 1,000 retained draws each',71,608,1050,53,27,{color:muted});

s=slide('Posterior predictive check',`6:00–7:00
There are two distinct checks. First, are the chains behaving similarly? We inspect trace plots for overlap and use R-hat to compare within-chain and between-chain variation. The saved brms summaries have R-hat values near one, and the station variation parameter fluctuates more than several weather slopes. Second, can the fitted model reproduce features of the data? The dark curve is the observed distribution and the lighter curves represent 200 replicated datasets. The overall distributions line up reasonably well. This is a check of the pooled response distribution. Features such as station-specific extremes would require their own checks.`,'vignette.qmd, Approach B Diagnostics and Results, figures/cmdstan_hmc/convergence_statistics.csv and posterior_predictive.png');
await img(s,'cmdstan_hmc/posterior_predictive.png',66,141,743,493,'Observed and replicated response distributions for the brms model');
item(s,'Chain agreement','Trace plots show overlap.\nReported R̂ values are near 1.',835,211,375);
item(s,'Predictive fit','Replicated distributions resemble\nthe observed distribution.',835,392,375);

s=slide('What we found',`7:00–7:30
There are two results I’d leave you with. First, when we used the same weather variables, our hand-coded HMC and the two OLS fits gave fairly similar slopes. Second, both hierarchical models put Wanliu at the low end of the three station baselines. The posterior draws give us a way to see how much uncertainty there is around those estimates.`,'vignette.qmd, Approach A Results, Approach B Results, and Conclusion');
item(s,'HMC','We ran HMC by hand in R and through Stan with brms.',72,182,1120);
item(s,'Weather coefficients','Hand-coded HMC and its OLS benchmarks gave broadly similar slope estimates.',72,340,1120);
item(s,'Station baselines','Both hierarchical analyses estimated the lowest baseline at Wanliu.',72,498,1120);

for(const [i,slide] of p.slides.items.entries()){
  const png=await p.export({slide,format:'png',scale:1});
  await fs.writeFile('.ppt-build/slide-'+(i+1)+'.png',new Uint8Array(await png.arrayBuffer()));
}
const candidatePath=path.resolve('.ppt-build/candidate.pptx');
await (await PresentationFile.exportPptx(p)).save(candidatePath);
const skill='/Users/shenrunxin/.codex/plugins/cache/openai-primary-runtime/presentations/26.1123.11515/skills/presentations';
const {finalizePresentation}=await import(skill+'/container_tools/artifact_tool_utils.mjs');
await finalizePresentation({
  workspaceDir:process.cwd(),candidatePath,
  finalPath:path.resolve('output/Beijing_Air_Quality_HMC_Revised.pptx'),
  pythonExecutable:'/Users/shenrunxin/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3',
  integrityValidatorPath:skill+'/container_tools/inspect_presentation_package_integrity.py',
  layoutValidatorPath:skill+'/container_tools/inspect_presentation_layout_geometry.py',
  layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-heading-fit'],
  explicitTotalSlideCount:9,fontPolicy:{basis:'design',families:['Arial']},
  verifyArtifactToolImport:true,receiptPath:path.resolve('.ppt-build/validation.json'),
});
